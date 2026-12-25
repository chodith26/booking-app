import unittest
import json
import urllib.request
import urllib.error
import http.cookiejar
from concurrent.futures import ThreadPoolExecutor
from threading import Barrier
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo
import uuid
import os

BASE_URL = os.getenv("BASE_URL", "http://127.0.0.1:5000").rstrip("/")
IST = ZoneInfo("Asia/Kolkata")

N = 15
class TestBookingConcurrency(unittest.TestCase):
        @classmethod
        def setUpClass(cls):
            try:
                response = urllib.request.urlopen(
                    f"{BASE_URL}/api/auth/me",
                    timeout=3
                )
                response.close()

            except urllib.error.HTTPError as error:
                # HTTP 401 is also proof that the server is reachable.
                error.close()

            except (urllib.error.URLError, TimeoutError, OSError) as error:
                raise unittest.SkipTest(
                    f"Flask server is not reachable: {error}"
                )

        def create_user(self, index):
            email = f"concurrency{index}_{uuid.uuid4().hex[:8]}@example.com"

            cookie_jar = http.cookiejar.CookieJar()

            opener = urllib.request.build_opener(
                urllib.request.HTTPCookieProcessor(cookie_jar)
            )

            payload = {
                "name": f"Concurrency User {index}",
                "email": email,
                "password": "TestPass123!"
            }

            data = json.dumps(payload).encode("utf-8")

            request = urllib.request.Request(
                f"{BASE_URL}/api/auth/register",
                data=data,
                headers={"Content-Type": "application/json"},
                method="POST"
            )

            with opener.open(request, timeout=10) as response:
                result = json.loads(response.read().decode("utf-8"))

            return opener

        def attempt_booking(self, opener, barrier, resource_id, start, end):
            payload = {
                "resource_id": resource_id,
                "start": start,
                "end": end
            }

            data = json.dumps(payload).encode("utf-8")

            request = urllib.request.Request(
                f"{BASE_URL}/api/bookings",
                data=data,
                headers={"Content-Type": "application/json"},
                method="POST"
            )

            # Wait until all 15 threads are ready.
            barrier.wait(timeout=15)

            try:
                with opener.open(request, timeout=20) as response:
                    status = response.status
                    body = json.loads(response.read().decode("utf-8"))

            except urllib.error.HTTPError as error:
                status = error.code
                body = json.loads(error.read().decode("utf-8"))
                error.close()

            return status, body 

        def test_only_one_user_can_book_same_slot(self):

            # Create 15 independent authenticated users.
            openers = [
                self.create_user(i)
                for i in range(1, N + 1)
            ]

            # Choose a date 3 days ahead.
            booking_date = datetime.now(IST).date() + timedelta(days=3)

            start = f"{booking_date}T10:00:00+05:30"
            end = f"{booking_date}T11:00:00+05:30"

            resource_id = 1

            # All 15 threads must reach the barrier.
            barrier = Barrier(N)

            with ThreadPoolExecutor(max_workers=N) as executor:

                futures = [
                    executor.submit(
                        self.attempt_booking,
                        opener,
                        barrier,
                        resource_id,
                        start,
                        end
                    )
                    for opener in openers
                ]

                results = [
                    future.result(timeout=30)
                    for future in futures
                ]

            # Count HTTP statuses.
            status_counts = {}

            for status, body in results:
                status_counts[status] = status_counts.get(status, 0) + 1

            print("\nHTTP status counts:", status_counts)

            # Count how conflicts were detected.
            detected_by_counts = {}

            for status, body in results:
                if status == 409:
                    detected_by = body.get("error", {}).get(
                        "detected_by",
                        "unknown"
                    )
                    
                    detected_by_counts[detected_by] = (
                        detected_by_counts.get(detected_by, 0) + 1
                    )

            print("Conflict detection counts:", detected_by_counts)

            # Identify every user who successfully created a booking.
            winners = [
                (opener, body["booking"]["id"])
                for opener, (status, body) in zip(openers, results)
                if status == 201
            ]

            print("Number of successful bookings:", len(winners))

            # Cancel successful bookings to release the slot.
            for winner_opener, booking_id in winners:

                cancel_status = self.cancel_booking(
                    winner_opener,
                    booking_id
                )

                print("Winner booking cancelled:", cancel_status)

                self.assertEqual(cancel_status, 200)

            # Exactly one booking must succeed, and 14 must be rejected.
            self.assertEqual(status_counts, {201: 1, 409: 14})

        def cancel_booking(self, opener, booking_id):
            request = urllib.request.Request(
                f"{BASE_URL}/api/bookings/{booking_id}/cancel",
                data=b"",
                headers={"Content-Type": "application/json"},
                method="POST"
            )

            with opener.open(request, timeout=10) as response:
                return response.status