-- ============================================
-- BREAK IT: DATABASE CONSTRAINT EXPERIMENTS
-- ============================================
-- Run each statement separately.
-- Each statement is expected to fail.
-- Do not execute the entire file as one transaction.

-- TEST 1: Duplicate email
-- Expected SQLSTATE: 23505 (unique_violation)

INSERT INTO users (name, email, password_hash)
VALUES ('Duplicate User', 'demo@example.com', 'dummy');


-- TEST 2: Uppercase email
-- Expected SQLSTATE: 23514 (check_violation)

INSERT INTO users (name, email, password_hash)
VALUES ('Uppercase Email', 'TEST@example.com', 'dummy');


-- TEST 3: Invalid user role
-- Expected SQLSTATE: 23514 (check_violation)

INSERT INTO users (name, email, password_hash, role)
VALUES ('Invalid Role', 'invalidrole@example.com', 'dummy', 'superuser');


-- TEST 4: Invalid resource opening/closing times
-- Expected SQLSTATE: 23514 (check_violation)

INSERT INTO resources (name, kind, opens_at, closes_at)
VALUES ('Invalid Hours', 'Test', '18:00', '09:00');


-- TEST 5: Invalid user foreign key
-- Expected SQLSTATE: 23503 (foreign_key_violation)

INSERT INTO bookings (user_id, resource_id, starts_at, ends_at)
VALUES (99999, 1, '2026-12-25 10:00:00+05:30',
                   '2026-12-25 11:00:00+05:30');


-- TEST 6: Invalid resource foreign key
-- Expected SQLSTATE: 23503 (foreign_key_violation)

INSERT INTO bookings (user_id, resource_id, starts_at, ends_at)
VALUES (1, 99999, '2026-12-25 10:00:00+05:30',
                  '2026-12-25 11:00:00+05:30');


-- TEST 7: End time equal to start time
-- Expected SQLSTATE: 23514 (check_violation)

INSERT INTO bookings (user_id, resource_id, starts_at, ends_at)
VALUES (1, 1, '2026-12-25 15:00:00+05:30',
            '2026-12-25 15:00:00+05:30');


-- TEST 8: Invalid booking status
-- Expected SQLSTATE: 23514 (check_violation)

INSERT INTO bookings (user_id, resource_id, starts_at, ends_at, status)
VALUES (1, 1, '2026-12-25 10:00:00+05:30',
            '2026-12-25 11:00:00+05:30', 'pending');


-- TEST 9: Cancellation consistency violation
-- Expected SQLSTATE: 23514 (check_violation)

INSERT INTO bookings
    (user_id, resource_id, starts_at, ends_at, status, cancelled_at)
VALUES
    (1, 1, '2026-12-25 12:00:00+05:30',
            '2026-12-25 13:00:00+05:30', 'confirmed',
            '2026-12-25 11:00:00+05:30');


-- TEST 10: Overlapping confirmed bookings
-- Expected SQLSTATE: 23P01 (exclusion_violation)

INSERT INTO bookings (user_id, resource_id, starts_at, ends_at)
VALUES (1, 1, '2026-12-24 18:00:00+05:30',
            '2026-12-24 19:00:00+05:30');