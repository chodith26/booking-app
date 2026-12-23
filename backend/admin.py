from flask import Blueprint
from backend.auth import login_required, admin_required
from backend.db import get_db, fetch_all
from backend.timeutils import to_ist_iso

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")

@admin_bp.route("/bookings", methods=["GET"])
@admin_required
def admin_bookings():
    conn = get_db()

    bookings = fetch_all(
        conn,
        """
        SELECT
            b.id,
            b.user_id,
            u.name AS user_name,
            u.email AS user_email,
            b.resource_id,
            r.name AS resource_name,
            b.starts_at,
            b.ends_at,
            b.status,
            b.created_at,
            b.cancelled_at
        FROM bookings AS b
        JOIN users AS u
            ON b.user_id = u.id
        JOIN resources AS r
            ON b.resource_id = r.id
        ORDER BY b.created_at DESC
        LIMIT 200;
        """
    )

    # Convert booking timestamps to IST ISO 8601 format
    for booking in bookings:
        booking["starts_at"] = to_ist_iso(booking["starts_at"])
        booking["ends_at"] = to_ist_iso(booking["ends_at"])
        booking["created_at"] = to_ist_iso(booking["created_at"])

        booking["cancelled_at"] = (
            to_ist_iso(booking["cancelled_at"])
            if booking["cancelled_at"] is not None
            else None
        )

    return {
        "bookings": bookings
    }, 200
