-- TEST 4: End time equal to start time (should FAIL)

INSERT INTO bookings
    (user_id, resource_id, starts_at, ends_at)
VALUES
    (1, 1, '2026-12-10 15:00:00+05:30',
            '2026-12-10 15:00:00+05:30');