SELECT id
FROM bookings
WHERE resource_id = 1
  AND status = 'confirmed'
  AND starts_at < '2026-12-18 08:00:00+05:30'
  AND ends_at > '2026-12-18 07:00:00+05:30';

-- Day 13: Race condition experiment
-- WARNING: Development database only.
-- The INSERT below is commented out to prevent accidental execution.

-- INSERT INTO bookings (
--     user_id,
--     resource_id,
--     starts_at,
--     ends_at,
--     status
-- )
-- VALUES (
--     4,
--     1,
--     '2026-12-18 07:00:00+05:30',
--     '2026-12-18 08:00:00+05:30',
--     'confirmed'
-- );

SELECT
    b1.id AS booking_1,
    b2.id AS booking_2,
    b1.resource_id,
    b1.starts_at,
    b1.ends_at,
    b2.starts_at,
    b2.ends_at
FROM bookings b1
JOIN bookings b2
    ON b1.resource_id = b2.resource_id
    AND b1.id < b2.id
    AND b1.starts_at < b2.ends_at
    AND b1.ends_at > b2.starts_at
WHERE b1.status = 'confirmed'
  AND b2.status = 'confirmed';