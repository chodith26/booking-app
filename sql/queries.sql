-- ============================================
-- QUERY 1: Confirmed bookings overlapping
-- a given time interval
-- ============================================

SELECT
    b.id,
    u.name AS user_name,
    r.name AS resource_name,
    b.starts_at,
    b.ends_at,
    b.status
FROM bookings b
JOIN users u ON b.user_id = u.id
JOIN resources r ON b.resource_id = r.id
WHERE
    r.name = 'Main Turf'
    AND b.status = 'confirmed'
    AND b.starts_at < TIMESTAMPTZ '2026-12-09 20:00:00+05:30'
    AND b.ends_at > TIMESTAMPTZ '2026-12-09 18:00:00+05:30';

-- ============================================
-- QUERY 2: Confirmed bookings touching an IST day
-- ============================================

SELECT
    b.id,
    u.name AS user_name,
    r.name AS resource_name,
    b.starts_at,
    b.ends_at,
    b.status
FROM bookings b
JOIN users u ON b.user_id = u.id
JOIN resources r ON b.resource_id = r.id
WHERE
    r.name = 'Main Turf'
    AND b.status = 'confirmed'

    -- Booking starts before the end of 9 December
    AND b.starts_at <
        (DATE '2026-12-10' + TIME '00:00')
        AT TIME ZONE 'Asia/Kolkata'

    -- Booking ends after the start of 9 December
    AND b.ends_at >
        (DATE '2026-12-09' + TIME '00:00')
        AT TIME ZONE 'Asia/Kolkata';

-- ============================================
-- QUERY 3: Count a user's upcoming confirmed bookings
-- ============================================

SELECT
    u.name AS user_name,
    COUNT(b.id) AS upcoming_confirmed_bookings
FROM users u
LEFT JOIN bookings b
    ON u.id = b.user_id
    AND b.status = 'confirmed'
    AND b.starts_at > now()
WHERE u.email = 'demo@example.com'
GROUP BY u.id, u.name;