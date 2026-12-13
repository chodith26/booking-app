import unittest
from datetime import datetime, timezone

from backend.timeutils import (
    parse_iso,
    to_ist_iso,
    parse_date
)

class TestTimeUtils(unittest.TestCase):
    def test_parse_iso_with_offset(self):
        result = parse_iso("2026-12-11T10:30:00+05:30")
        self.assertEqual(
            result.isoformat(),
            "2026-12-11T10:30:00+05:30"
        )

    def test_parse_iso_with_z(self):
        result = parse_iso("2026-12-11T10:30:00Z")
        self.assertEqual(
            result.isoformat(),
            "2026-12-11T10:30:00+00:00"
        )

    def test_parse_iso_without_timezone(self):
        with self.assertRaises(ValueError):
            parse_iso("2026-12-11T10:30:00")

    def test_parse_iso_invalid_string(self):
        with self.assertRaises(ValueError):
            parse_iso("hello-world")

    def test_parse_iso_non_string(self):
        with self.assertRaises(ValueError):
            parse_iso(12345)

    def test_to_ist_iso(self):
        dt = datetime.fromisoformat("2026-12-11T05:00:00+00:00")
        result = to_ist_iso(dt)
        self.assertEqual(
            result,
            "2026-12-11T10:30:00+05:30"
        )

    def test_to_ist_iso_without_timezone(self):
        dt = datetime(2026, 12, 11, 10, 30)

        with self.assertRaises(ValueError):
            to_ist_iso(dt)

    def test_parse_date_valid(self):
        result = parse_date("2026-12-11")

        self.assertEqual(
            result.isoformat(),
            "2026-12-11"
        )

    def test_parse_date_invalid(self):
        with self.assertRaises(ValueError):
            parse_date("2026-15-45")

    def test_parse_date_non_string(self):
        with self.assertRaises(ValueError):
            parse_date(12345)