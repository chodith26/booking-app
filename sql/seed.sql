
-- =================================
-- 1. INSERT USERS
-- =================================

INSERT INTO users (name, email, password_hash)
VALUES (
    'Harry',
    'demo@example.com',
    'scrypt:32768:8:1$mEcsw8EDjDlDwStX$330d44d01832b2d1da49f5aaa13e3d8390aa0ab524805ca05c4b90fe0644ae13c2c7070d2225ca862c66b9e2ff0e17b77e52554e03667c64073e119f8a7e06fe'
);

INSERT INTO users (name, email, password_hash, role)
VALUES (
    'Admin',
    'admin@example.com',
    'scrypt:32768:8:1$8rFgH006YcO8hu29$0f5ee04626142a861dd27a35602de0726c73ae795a71aae8a1f67d7210761d2e36dd07a37195576b232ecf401110277a44d5f80b489c996b226a04e6d751c1b0',
    'admin'
);

INSERT INTO users (name, email, password_hash)
VALUES (
    'Hermione',
    'hermione@example.com',
    'scrypt:32768:8:1$qSqckdayi6NYiYyt$c82d3481290dfbbbfb4ad5afb86bec2b9420fb001d070c6c0a31a169374e378a44cd6df74c6873a11194a9af4e2accaa6710c7ffdc677b44d07d68192682458f'
);

INSERT INTO users (name, email, password_hash)
VALUES (
    'Ron',
    'ron@example.com',
    'scrypt:32768:8:1$j5IcD48PFTWEjhdC$a95c8ba79a40ce04cb15128fb66a34d36f07ae615fee6d5422c534841e5f4455b387fb900476eec61d117895d21c7afe39fdb35f83738ab051c5cf402ed0964c'
);

SELECT id, name, email, role
FROM users
ORDER BY id;

-- =================================
-- 2. INSERT RESOURCES
-- =================================

INSERT INTO resources (
    name, kind, description, opens_at, closes_at, is_active
)
VALUES (
    'Main Turf',
    'Sports',
    'Outdoor football and cricket facility',
    '06:00',
    '22:00',
    TRUE
);

INSERT INTO resources (
    name, kind, description, opens_at, closes_at, is_active
)
VALUES
(
    'Study Room 1',
    'Study',
    'Quiet study space for individual students',
    '08:00',
    '21:00',
    TRUE
),
(
    'Study Room 2',
    'Study',
    'Study space for group discussions',
    '08:00',
    '21:00',
    TRUE
),
(
    'Seminar Hall',
    'Event',
    'Hall for seminars and presentations',
    '09:00',
    '18:00',
    TRUE
),
(
    'Old Turf',
    'Sports',
    'Older outdoor sports facility',
    '06:00',
    '20:00',
    FALSE
);

SELECT *
FROM resources
ORDER BY id;

-- ============================================
-- BOOKING 1: Harry books Main Turf tomorrow
-- Time: 18:00 - 19:00 IST
-- Status: Confirmed
-- ============================================

INSERT INTO bookings (
    user_id,
    resource_id,
    starts_at,
    ends_at
)
VALUES (
    (SELECT id FROM users
     WHERE email = 'demo@example.com'),

    (SELECT id FROM resources
     WHERE name = 'Main Turf'),

    (((now() AT TIME ZONE 'Asia/Kolkata')::date + 1)
        + TIME '18:00') AT TIME ZONE 'Asia/Kolkata',

    (((now() AT TIME ZONE 'Asia/Kolkata')::date + 1)
        + TIME '19:00') AT TIME ZONE 'Asia/Kolkata'
);

SELECT
    b.id,
    u.name AS user_name,
    r.name AS resource_name,
    b.starts_at,
    b.ends_at,
    b.status
FROM bookings b
JOIN users u ON b.user_id = u.id
JOIN resources r ON b.resource_id = r.id;

-- Change the user email to hermione@example.com.
-- Keep the resource as Main Turf.
-- Change the start time to 19:00.
-- Change the end time to 20:00.
-- Keep status as the default confirmed.

INSERT INTO bookings (
    user_id,
    resource_id,
    starts_at,
    ends_at
)
VALUES (
    (SELECT id FROM users
     WHERE email = 'hermione@example.com'),

    (SELECT id FROM resources
     WHERE name = 'Main Turf'),

    (((now() AT TIME ZONE 'Asia/Kolkata')::date + 1)
        + TIME '19:00') AT TIME ZONE 'Asia/Kolkata',

    (((now() AT TIME ZONE 'Asia/Kolkata')::date + 1)
        + TIME '20:00') AT TIME ZONE 'Asia/Kolkata'
);

-- ============================================
-- BOOKING 3: Ron's cancelled overlapping booking
-- Time: 18:30 - 19:30 IST
-- Status: Cancelled
-- ============================================

INSERT INTO bookings (
    user_id,
    resource_id,
    starts_at,
    ends_at,
    status,
    cancelled_at
)
VALUES (
    (SELECT id FROM users
     WHERE email = 'ron@example.com'),

    (SELECT id FROM resources
     WHERE name = 'Main Turf'),

    (((now() AT TIME ZONE 'Asia/Kolkata')::date + 1)
        + TIME '18:30') AT TIME ZONE 'Asia/Kolkata',

    (((now() AT TIME ZONE 'Asia/Kolkata')::date + 1)
        + TIME '19:30') AT TIME ZONE 'Asia/Kolkata',

    'cancelled',
    now()
);

SELECT
    b.id,
    u.name AS user_name,
    r.name AS resource_name,
    b.starts_at,
    b.ends_at,
    b.status,
    b.cancelled_at
FROM bookings b
JOIN users u ON b.user_id = u.id
JOIN resources r ON b.resource_id = r.id
ORDER BY b.id;

-- ============================================
-- BOOKING 4: Ron's past booking
-- Date: Yesterday
-- Time: 10:00 - 11:00 IST
-- Status: Confirmed (default)
-- ============================================

INSERT INTO bookings (
    user_id,
    resource_id,
    starts_at,
    ends_at
)
VALUES (
    (SELECT id FROM users
     WHERE email = 'ron@example.com'),

    (SELECT id FROM resources
     WHERE name = 'Study Room 1'),

    (((now() AT TIME ZONE 'Asia/Kolkata')::date - 1)
        + TIME '10:00') AT TIME ZONE 'Asia/Kolkata',

    (((now() AT TIME ZONE 'Asia/Kolkata')::date - 1)
        + TIME '11:00') AT TIME ZONE 'Asia/Kolkata'
);

SELECT
    b.id,
    u.name,
    r.name AS resource,
    b.starts_at,
    b.ends_at,
    b.status
FROM bookings b
JOIN users u ON b.user_id = u.id
JOIN resources r ON b.resource_id = r.id
ORDER BY b.id;