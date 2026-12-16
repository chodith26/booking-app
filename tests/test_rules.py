import unittest
from datetime import datetime, time, timedelta

from backend.rules import validate_booking
from backend.timeutils import IST
from backend.errors import ApiError


class TestBookingRules(unittest.TestCase):
    def setUp(self):
        # Fixed reference time for every test
        self.now = datetime(
            2026, 12, 14, 10, 0,
            tzinfo=IST
        )

        self.opens_at = time(6, 0)
        self.closes_at = time(22, 0)

        self.start = datetime(
            2026, 12, 15, 10, 0,
            tzinfo=IST
        )

        self.end = self.start + timedelta(hours=1)

    def test_exactly_two_hours(self):
        end = self.start + timedelta(hours=2)
        validate_booking(self.start, end, self.opens_at, self.closes_at, self.now)

    def test_too_long(self):
        end = self.start + timedelta(hours=2, minutes=30)

        with self.assertRaises(ApiError) as context:
            validate_booking(
                self.start,
                end,
                self.opens_at,
                self.closes_at,
                self.now
            )

        self.assertEqual(context.exception.code, "too_long")

    def test_end_at_closing(self):
        end = datetime(
            2026, 12, 15, 22, 0,
            tzinfo=IST
        )
        start = end - timedelta(hours=2)

        validate_booking(
            start,
            end,
            self.opens_at,
            self.closes_at,
            self.now
        )

    def test_start_at_opening(self):
        start = datetime(2026, 12, 15, 6, 0, tzinfo=IST)
        end = start + timedelta(hours=2)

        validate_booking(start, end, self.opens_at, self.closes_at, self.now)

    def test_after_closing(self):
        start = datetime(2026, 12, 15, 21, 0, tzinfo=IST)
        end = datetime(2026, 12, 15, 23, 0, tzinfo=IST)

        with self.assertRaises(ApiError) as context:
            validate_booking(start, end, self.opens_at, self.closes_at, self.now)

        self.assertEqual(context.exception.code, "outside_hours")

    def test_off_grid_minutes(self):
        start = datetime(2026, 12, 15, 10, 15, tzinfo=IST)
        end = start + timedelta(hours=1)

        with self.assertRaises(ApiError) as context:
            validate_booking(start, end, self.opens_at, self.closes_at, self.now)

        self.assertEqual(context.exception.code, "off_grid")

    def test_off_grid_seconds(self):
        start = datetime(2026, 12, 15, 10, 0, 1, tzinfo=IST)
        end = start + timedelta(hours=1)

        with self.assertRaises(ApiError) as context:
            validate_booking(start, end, self.opens_at, self.closes_at, self.now)

        self.assertEqual(context.exception.code, "off_grid")

    def test_start_equal_to_now(self):
        start = self.now
        end = start + timedelta(hours=1)

        with self.assertRaises(ApiError) as context:
            validate_booking(start, end, self.opens_at, self.closes_at, self.now)

        self.assertEqual(context.exception.code, "in_past")

    def test_booking_date_limit(self):
        test_cases = [
            (14, True),
            (15, False)
        ]

        for days, should_pass in test_cases:
            with self.subTest(days=days):
                start = datetime(
                    2026, 12, 14, 10, 0, tzinfo=IST
                ) + timedelta(days=days)

                end = start + timedelta(hours=1)

                if should_pass:
                    validate_booking(
                        start, end, self.opens_at,
                        self.closes_at, self.now
                    )
                else:
                    with self.assertRaises(ApiError) as context:
                        validate_booking(
                            start, end, self.opens_at,
                            self.closes_at, self.now
                        )

                    self.assertEqual(context.exception.code, "too_far")

    def test_invalid_range(self):
        test_cases = [
            self.start,  # End equals start
            self.start - timedelta(minutes=30)  # End before start
        ]

        for end in test_cases:
            with self.subTest(end=end):
                with self.assertRaises(ApiError) as context:
                    validate_booking(
                        self.start,
                        end,
                        self.opens_at,
                        self.closes_at,
                        self.now
                    )

                self.assertEqual(context.exception.code, "invalid_range")

    def test_utc_and_ist_equivalence(self):
        start_utc = datetime.fromisoformat("2026-12-15T04:30:00+00:00")
        end_utc = datetime.fromisoformat("2026-12-15T05:30:00+00:00")

        validate_booking(
            start_utc,
            end_utc,
            self.opens_at,
            self.closes_at,
            self.now
        )