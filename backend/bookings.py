from flask import Blueprint, request, g
from backend.auth import login_required
from backend.db import get_db, fetch_one, fetch_all
from backend.errors import ApiError
from datetime import datetime
from backend.timeutils import IST, parse_iso, to_ist_iso
from backend.rules import validate_booking
from pg8000.exceptions import DatabaseError
import os
import time

bookings_bp = Blueprint(
    "bookings_bp",
    __name__,
    url_prefix="/api/bookings"
)

@bookings_bp.route("", methods=["POST"])
@login_required
def bookings():
    #0. Read the JSON body
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        raise ApiError(
            400,
            "invalid_input",
            "Request body must be a JSON object."
        )

    #1. Validate required fields
    required_fields = ["resource_id", "start", "end"]

    for field in required_fields:
        if field not in data:
            raise ApiError(
                400,
                "invalid_input",
                f"Missing required field: {field}."
            )

    #2. Validate field types
    resource_id = data["resource_id"]
    start = data["start"]
    end = data["end"]

    if isinstance(resource_id, bool) or not isinstance(resource_id, int):
        raise ApiError(
            400,
            "invalid_input",
            "resource_id must be an integer."
        )

    if not isinstance(start, str) or not isinstance(end, str):
        raise ApiError(
            400,
            "invalid_input",
            "start and end must be strings."
        )

    # 3. Get database connection
    conn = get_db()
    try:
        # 3.5 Lock the user
        lock = fetch_one(
            conn,
            """
            SELECT id
            FROM users
            WHERE id = %s
            FOR UPDATE;
            """,
            (g.user["id"],)
        )

        # Decide whether to disable resource locking
        disable_resource_lock = (
            os.getenv("APP_ENV") == "test"
            and os.getenv("DISABLE_ROW_LOCK") == "1"
        )

        # Build resource query conditionally
        sql = """
            SELECT id, name, opens_at, closes_at
            FROM resources
            WHERE id = %s
            AND is_active = TRUE
        """ + ("" if disable_resource_lock else "FOR UPDATE")

        # 4. Fetch the requested active resource
        resource = fetch_one(
            conn,
            sql,
            (resource_id,)
        )

        # 5. Check whether resource exists
        if resource is None:
            raise ApiError(
                404,
                "resource_not_found",
                "Resource not found."
            )

        # 6. Parse start and end timestamps
        try:
            start_dt = parse_iso(data["start"])
            end_dt = parse_iso(data["end"])
        except ValueError:
            raise ApiError(
                400,
                "invalid_input",
                "Invalid datetime format. Provide ISO 8601 timestamps with a timezone."
            )

        # 7. Get current time in IST
        now = datetime.now(IST)

        # 8. Apply booking rules
        validate_booking(
            start_dt,
            end_dt,
            resource["opens_at"],
            resource["closes_at"],
            now
        )

        # 9. Count user's upcoming confirmed bookings
        booking_count = fetch_one(
            conn,
            """
            SELECT COUNT(*) AS total
            FROM bookings
            WHERE user_id = %s
            AND status = 'confirmed'
            AND starts_at > %s;
            """,
            (g.user["id"], now)
        )

        # 10. Enforce maximum booking limit
        if booking_count["total"] >= 3:
            raise ApiError(
                409,
                "limit_reached",
                "You can have a maximum of 3 upcoming confirmed bookings."
            )

        # 11. Check for overlapping confirmed bookings
        conflict = fetch_one(
            conn,
            """
            SELECT EXISTS (
                SELECT 1
                FROM bookings
                WHERE resource_id = %s
                AND status = 'confirmed'
                AND starts_at < %s
                AND ends_at > %s
            ) AS has_conflict;
            """,
            (resource_id, end_dt, start_dt)
        )

       # 12. Reject overlapping bookings
        if conflict["has_conflict"]:
            raise ApiError(
                409,
                "slot_taken",
                "This resource is already booked for the requested time.",
                detected_by="check",
            )
        # 12.5 Introduce a test-only delay to reproduce race conditions
        if os.getenv("APP_ENV") == "test":
            delay_ms = int(os.getenv("RACE_DELAY_MS", "0"))

            if delay_ms > 0:
                time.sleep(delay_ms / 1000)
        # 13. Insert the booking
        booking = fetch_one(
            conn,
            """
            INSERT INTO bookings (
                user_id,
                resource_id,
                starts_at,
                ends_at,
                status
            )
            VALUES (%s, %s, %s, %s, 'confirmed')
            RETURNING id, resource_id, starts_at, ends_at, status;
            """,
            (g.user["id"], resource_id, start_dt, end_dt)
        )

        # 14. Commit the transaction
        conn.commit()

    except DatabaseError as ex:
        error_code = (
            ex.args[0].get("C")
            if ex.args and isinstance(ex.args[0], dict)
            else None
        )

        conn.rollback()

        if error_code == "23P01":
            raise ApiError(
                409,
                "slot_taken",
                "This resource is already booked for the requested time.",
                detected_by="constraint"
            )

        if error_code == "40P01":
            raise ApiError(
                409,
                "slot_taken",
                "A database deadlock occurred. Please retry your booking.",
                detected_by="deadlock",
            )

        raise


    # 15. Return successful response
    return {
        "message": "Booking created successfully.",
        "booking": {
            "id": booking["id"],
            "resource_id": booking["resource_id"],
            "starts_at": to_ist_iso(booking["starts_at"]),
            "ends_at": to_ist_iso(booking["ends_at"]),
            "status": booking["status"]
        }
    }, 201


@bookings_bp.route("/mine", methods=["GET"])
@login_required
def bookings_mine():
    conn = get_db()

    # Get the current time in IST
    current_time = datetime.now(tz=IST)

    # Fetch all bookings belonging to the logged-in user
    mine = fetch_all(
        conn,
        """
        SELECT
            b.id,
            b.user_id,
            b.resource_id,
            r.name AS resource_name,
            b.starts_at,
            b.ends_at,
            b.status,
            b.created_at
        FROM bookings AS b
        JOIN resources AS r
            ON b.resource_id = r.id
        WHERE b.user_id = %s
        ORDER BY b.created_at DESC;
        """,
        (g.user["id"],)
    )

    # Calculate whether each booking can be cancelled
    for booking in mine:
        can_cancel = (
            booking["status"] == "confirmed"
            and booking["starts_at"] > current_time
        )
        booking["starts_at"] = to_ist_iso(booking["starts_at"])
        booking["ends_at"] = to_ist_iso(booking["ends_at"])
        booking["created_at"] = to_ist_iso(booking["created_at"])
        booking["can_cancel"] = can_cancel

    # Return all bookings belonging to the logged-in user
    return {
        "bookings": mine
    }, 200


@bookings_bp.route("/<int:booking_id>/cancel", methods=["POST"])
@login_required
def cancel_booking(booking_id):
    conn = get_db()
    current_time = datetime.now(tz=IST)
    
    # Attempt to cancel the booking only if all conditions match
    cancelled = fetch_one(
        conn,
        """
        UPDATE bookings
        SET
            status = 'cancelled',
            cancelled_at = %s
        WHERE
            id = %s
            AND user_id = %s
            AND status = 'confirmed'
            AND starts_at > %s
        RETURNING id, user_id, resource_id, starts_at,
                  ends_at, status, cancelled_at;
        """,
        (
            current_time,
            booking_id,
            g.user["id"],
            current_time
        )
    )

    # If the UPDATE succeeded
    if cancelled is not None:
        conn.commit()

        return {
            "message": "Booking cancelled successfully.",
            "booking": {
                "id": cancelled["id"],
                "resource_id": cancelled["resource_id"],
                "starts_at": to_ist_iso(cancelled["starts_at"]),
                "ends_at": to_ist_iso(cancelled["ends_at"]),
                "status": cancelled["status"],
                "cancelled_at": to_ist_iso(cancelled["cancelled_at"]),
            }
        }, 200

    # If nothing was updated, find out why
    existing = fetch_one(
        conn,
        """
        SELECT id, user_id, status, starts_at
        FROM bookings
        WHERE id = %s;
        """,
        (booking_id,)
    )

    if existing is None:
        raise ApiError(
            404,
            "booking_not_found",
            "Booking not found."
        )

    if existing["user_id"] != g.user["id"]:
        raise ApiError(
            403,
            "forbidden",
            "You are not allowed to cancel this booking."
        )

    if existing["status"] == "cancelled":
        raise ApiError(
            409,
            "already_cancelled",
            "This booking has already been cancelled."
        )

    if existing["starts_at"] <= current_time:
        raise ApiError(
            409,
            "already_started",
            "This booking has already started."
        )

    raise ApiError(
        409,
        "booking_not_cancellable",
        "This booking cannot be cancelled."
    )
