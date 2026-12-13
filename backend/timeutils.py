from datetime import datetime, date, timezone, timedelta
IST = timezone(timedelta(hours=5, minutes=30))

def parse_iso(text):
    # 1. Check input type
    if not isinstance(text, str):
        raise ValueError("Input must be a string")

    try:
        # 2. Convert Z into +00:00 for compatibility
        if text.endswith("Z"):
            text = text[:-1] + "+00:00"

        # 3. Parse ISO datetime
        parsed_text = datetime.fromisoformat(text)

    except ValueError:
        raise ValueError("Invalid ISO datetime format")

    # 4. Reject datetime without timezone information
    if parsed_text.utcoffset() is None:
        raise ValueError("Datetime must include a timezone offset")

    # 5. Return aware datetime
    return parsed_text

def to_ist_iso(dt):
    # 1. Check whether input is a datetime object
    if not isinstance(dt, datetime):
        raise ValueError("Input must be a datetime object")

    # 2. Reject datetime without timezone information
    if dt.utcoffset() is None:
        raise ValueError("Datetime must include a timezone")

    # 3. Convert datetime to IST
    ist_datetime = dt.astimezone(IST)

    # 4. Convert datetime to ISO string
    return ist_datetime.isoformat()

def parse_date(text):
    # 1. Validate input type
    if not isinstance(text, str):
        raise ValueError("Input must be a string")

    try:
        # 2. Convert ISO date string into date object
        parsed_date = date.fromisoformat(text)

    except ValueError:
        raise ValueError("Invalid date format. Use YYYY-MM-DD")

    # 3. Return Python date object
    return parsed_date