from flask import Blueprint, request, g
from backend.auth import login_required
from backend.db import get_db, fetch_all, fetch_one
from backend.errors import ApiError
from datetime import datetime, timedelta
from backend.timeutils import IST, parse_date

resources_bp = Blueprint(
    "resources_bp",
    __name__,
    url_prefix="/api/resources"
)


@resources_bp.route("/", methods=["GET"])
@login_required
def resources():

    # 1. Get database connection
    conn = get_db()

    # 2. Fetch all active resources
    resources_list = fetch_all(
        conn,
        """
        SELECT id, name, kind, description,
               opens_at, closes_at, is_active
        FROM resources
        WHERE is_active = TRUE
        ORDER BY id;
        """
    )

    # 3. Format opening and closing hours
    for resource in resources_list:
        resource["opens_at"] = resource["opens_at"].strftime("%H:%M")
        resource["closes_at"] = resource["closes_at"].strftime("%H:%M")

    # 4. Return JSON response
    return {"resources": resources_list}, 200

@resources_bp.route("/<int:resource_id>", methods=["GET"])
@login_required
def get_resource(resource_id):
    # 1. Get database connection
    conn = get_db()

    # 2. Fetch one active resource using its ID
    resource = fetch_one(
        conn,
        """
        SELECT id, name, kind, description, opens_at, closes_at, is_active
        FROM resources
        WHERE id = %s AND is_active = TRUE;
        """,
        (resource_id,)
    )

    # 3. Check whether the resource exists
    if resource is None:
        raise ApiError(
            404,
            "RESOURCE_NOT_FOUND",
            "Resource not found."
        )

    # 4. Format opening and closing times
    resource["opens_at"] = resource["opens_at"].strftime("%H:%M")
    resource["closes_at"] = resource["closes_at"].strftime("%H:%M")

    # 5. Return resource details
    return {"resource": resource}, 200

def validate_availability_date():

    # 1. Get requested date
    date_av = request.args.get("date")

    # 2. Check whether date is provided
    if not date_av:
        raise ApiError(
            400,
            "INVALID_DATE",
            "Date is required."
        )

    # 3. Parse and validate date format
    try:
        par_date = parse_date(date_av)

        if par_date.isoformat() != date_av:
            raise ValueError("Date must use YYYY-MM-DD format")

    except ValueError:
        raise ApiError(
            400,
            "INVALID_DATE",
            "Invalid date. Use YYYY-MM-DD format."
        )

    # 4. Get today's date in IST
    today = datetime.now(IST).date()

    # 5. Calculate maximum allowed date
    max_date = today + timedelta(days=14)

    # 6. Validate date range
    if not today <= par_date <= max_date:
        raise ApiError(
            400,
            "DATE_OUT_OF_RANGE",
            "Bookings are allowed only from today through the next 14 days."
        )

    # 7. Return validated date
    return par_date

def build_resource_window(selected_date, resource):
    open_time = resource["opens_at"]
    close_time = resource["closes_at"]
    opening_datetime = datetime.combine(selected_date, open_time, tzinfo=IST)
    closing_datetime = datetime.combine(selected_date, close_time, tzinfo=IST)
    return opening_datetime, closing_datetime

def get_overlapping_bookings(conn, resource_id, opening_datetime, closing_datetime):
    listing = fetch_all(
        conn,
        """
        SELECT id, user_id, starts_at, ends_at
        FROM bookings
        WHERE resource_id = %s
          AND status = 'confirmed'
          AND starts_at < %s
          AND ends_at > %s;
        """,
        (
            resource_id,
            closing_datetime,
            opening_datetime
        )
    )

    return listing

def generate_slots(opening_datetime, closing_datetime):
    current = opening_datetime
    slots = []
    while current + timedelta(minutes=30) <= closing_datetime:
        slot_start = current
        slot_end = current + timedelta(minutes=30)
        slot = {}
        slot["starts_at"] = slot_start
        slot["ends_at"] = slot_end
        slots.append(slot)
        current = slot_end
    return slots

def classify_slots(slots, bookings, user_id):
    now = datetime.now(IST)

    for slot in slots:
        slot_start = slot["starts_at"]
        slot_end = slot["ends_at"]

        if slot_start <= now:
            slot["status"] = "past"
            slot["mine"] = False

        else:
            overlapping_bookings = [
                booking for booking in bookings
                if booking["starts_at"] < slot_end
                and booking["ends_at"] > slot_start
            ]

            if overlapping_bookings:
                slot["status"] = "booked"

                slot["mine"] = any(
                    booking["user_id"] == user_id
                    for booking in overlapping_bookings
                )

            else:
                slot["status"] = "free"
                slot["mine"] = False

    return slots

@resources_bp.route("/<int:resource_id>/availability", methods=["GET"])
@login_required
def availability(resource_id):

    # Step 1: Validate requested date
    selected_date = validate_availability_date()

    # Step 2: Get database connection
    conn = get_db()

    # Step 3: Fetch active resource
    resource = fetch_one(
        conn,
        """
        SELECT id, name, opens_at, closes_at
        FROM resources
        WHERE id = %s AND is_active = TRUE;
        """,
        (resource_id,)
    )

    if resource is None:
        raise ApiError(
            404,
            "RESOURCE_NOT_FOUND",
            "Resource not found."
        )

    # Step 4: Build opening and closing datetime
    opening_datetime, closing_datetime = build_resource_window(
        selected_date,
        resource
    )

    # Step 5: Fetch overlapping bookings
    bookings = get_overlapping_bookings(
        conn,
        resource_id,
        opening_datetime,
        closing_datetime
    )

    # Step 6: Generate and classify slots
    slots = generate_slots(opening_datetime, closing_datetime)

    slots = classify_slots(
        slots,
        bookings,
        g.user["id"]
    )

    # Step 7: Return response
    return {
        "resource": {
            "id": resource["id"],
            "name": resource["name"]
        },
        "date": selected_date.isoformat(),
        "slots": [
            {
                "starts_at": slot["starts_at"].isoformat(),
                "ends_at": slot["ends_at"].isoformat(),
                "status": slot["status"],
                "mine": slot["mine"]
            }
            for slot in slots
        ]
    }, 200