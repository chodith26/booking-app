





-- ============================================
-- BOOKING SYSTEM DATABASE SCHEMA
-- Database: booking_dev
-- ============================================


-- 1. Enable btree_gist extension

CREATE EXTENSION IF NOT EXISTS btree_gist;


-- 2. Drop existing tables
-- Drop child table before parent tables

DROP TABLE IF EXISTS bookings;
DROP TABLE IF EXISTS resources;
DROP TABLE IF EXISTS users;


-- 3. Create users table

CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL
        CHECK (email = lower(email)),
    password_hash TEXT NOT NULL,
    role VARCHAR(10) NOT NULL DEFAULT 'user'
        CHECK (role IN ('user', 'admin')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);


-- 4. Create resources table

CREATE TABLE resources (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name VARCHAR(100) UNIQUE NOT NULL,
    kind VARCHAR(50) NOT NULL,
    description TEXT,
    opens_at TIME NOT NULL,
    closes_at TIME NOT NULL
        CHECK (closes_at > opens_at),
    is_active BOOLEAN NOT NULL DEFAULT TRUE
);


-- 5. Create bookings table

CREATE TABLE bookings (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    user_id INTEGER NOT NULL
        REFERENCES users(id),

    resource_id INTEGER NOT NULL
        REFERENCES resources(id),

    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL
        CHECK (ends_at > starts_at),

    status VARCHAR(10) NOT NULL DEFAULT 'confirmed'
        CHECK (status IN ('confirmed', 'cancelled')),

    cancelled_at TIMESTAMPTZ,

    created_at TIMESTAMPTZ NOT NULL DEFAULT now(),

    -- Cancellation consistency rule
    CHECK (
        (status = 'cancelled') = (cancelled_at IS NOT NULL)
    )
);


-- 6. Prevent overlapping confirmed bookings
-- for the same resource

ALTER TABLE bookings
ADD CONSTRAINT bookings_no_overlap
EXCLUDE USING gist (
    resource_id WITH =,
    tstzrange(starts_at, ends_at, '[)') WITH &&
)
WHERE (status = 'confirmed');


-- ============================================
-- END OF SCHEMA
-- ============================================
