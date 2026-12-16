from datetime import datetime, timedelta
from backend.timeutils import IST
from backend.errors import ApiError

def validate_booking(start, end, opens_at, closes_at, now):
    # Rule 1: Invalid range
    if end <= start:
        raise ApiError(
            400,
            "invalid_range",
            "Booking end time must be after start time."
        )

    # Rule 2: Off-grid
    start_ist = start.astimezone(IST)
    end_ist = end.astimezone(IST)

    if (
        start_ist.minute not in (0, 30)
        or end_ist.minute not in (0, 30)
        or start_ist.second != 0
        or end_ist.second != 0
        or start_ist.microsecond != 0
        or end_ist.microsecond != 0
    ):
        raise ApiError(
            400,
            "off_grid",
            "Booking times must be on 30-minute boundaries."
        )

    # Rule 3: Too long
    duration = end - start

    if duration > timedelta(hours=2):
        raise ApiError(
            400,
            "too_long",
            "Bookings cannot exceed 2 hours."
        )

    # Rule 4: In past
    now_ist = now.astimezone(IST)

    if start_ist <= now_ist:
        raise ApiError(
            400,
            "in_past",
            "Booking start time must be in the future."
        )

    # Rule 5: Too far
    today = now_ist.date()
    max_date = today + timedelta(days=14)

    if start_ist.date() > max_date:
        raise ApiError(
            400,
            "too_far",
            "Bookings can only be made within the next 14 days."
        )

    # Rule 6: Outside hours
    if (
        start_ist.date() != end_ist.date()
        or start_ist.time() < opens_at
        or end_ist.time() > closes_at
    ):
        raise ApiError(
            400,
            "outside_hours",
            "Booking must be within the resource opening hours on the same day."
        )