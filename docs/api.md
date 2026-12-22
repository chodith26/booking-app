
# Booking System API Documentation

## 1. Overview

The Booking System is a REST API developed using Python, Flask, and PostgreSQL.

It allows authenticated users to:

- Register and log in.
- View available resources.
- Check resource availability.
- Create bookings.
- View their own bookings.
- Cancel eligible bookings.

Administrators can view all bookings.

## 2. Base URL

```text
http://127.0.0.1:5000
```

All API endpoints use the `/api` prefix.

## 3. Authentication

The application uses session-based authentication through Flask sessions.

After successful registration or login, the server stores the user's ID in the session.

Protected endpoints require an authenticated session.

The `login_required` decorator verifies the session and retrieves the current user from the database.

The `admin_required` decorator additionally checks whether the authenticated user has the `admin` role.

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register a new user | Public |
| POST | `/api/auth/login` | Log in | Public |
| POST | `/api/auth/logout` | Log out | Public |
| GET | `/api/auth/me` | Get current user details | Authenticated |

### 3.1 Register

**Endpoint:** `POST /api/auth/register`

Request body:

```json
{
  "name": "Harry",
  "email": "harry@example.com",
  "password": "password123"
}
```

Validation:

- Name must contain between 1 and 60 characters.
- Email must be a string containing a valid-looking email address.
- Password must contain between 8 and 128 characters.
- Email is trimmed and converted to lowercase.
- Password is hashed before being stored.

Successful response: `201 Created`

```json
{
  "message": "Registration successful",
  "user": {
    "id": 1,
    "name": "Harry",
    "email": "harry@example.com",
    "role": "user"
  }
}
```

Possible errors:

| Status | Error code | Description |
|---|---|---|
| 400 | `INVALID_INPUT` | Invalid request data |
| 409 | `EMAIL_TAKEN` | Email already exists |

Registration also creates an authenticated session.

### 3.2 Login

**Endpoint:** `POST /api/auth/login`

Request body:

```json
{
  "email": "harry@example.com",
  "password": "password123"
}
```

Successful response: `200 OK`

```json
{
  "message": "Login successful",
  "user": {
    "id": 1,
    "name": "Harry",
    "email": "harry@example.com",
    "role": "user"
  }
}
```

Possible errors:

| Status | Error code | Description |
|---|---|---|
| 400 | `INVALID_INPUT` | Invalid request data |
| 401 | `INVALID_CREDENTIALS` | Invalid email or password |

The password hash is never included in the response.

### 3.3 Logout

**Endpoint:** `POST /api/auth/logout`

Clears the current session.

Successful response: `204 No Content`

No response body is returned.

### 3.4 Current User

**Endpoint:** `GET /api/auth/me`

Returns the details of the currently authenticated user.

Successful response: `200 OK`

```json
{
  "user": {
    "id": 1,
    "name": "Harry",
    "email": "harry@example.com",
    "role": "user"
  }
}
```

If the user is not authenticated, the endpoint returns:

- Status: `401 Unauthorized`
- Error code: `UNAUTHORIZED`

## 4. Resource Endpoints

All resource endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/resources/` | List active resources |
| GET | `/api/resources/<resource_id>` | Get resource details |
| GET | `/api/resources/<resource_id>/availability?date=YYYY-MM-DD` | Check resource availability |

### 4.1 List Resources

**Endpoint:** `GET /api/resources/`

Returns all active resources ordered by ID.

Successful response: `200 OK`

```json
{
  "resources": [
    {
      "id": 1,
      "name": "Main Turf",
      "kind": "Sports",
      "description": "Sports facility",
      "opens_at": "06:00",
      "closes_at": "22:00",
      "is_active": true
    }
  ]
}
```

The values above illustrate the response structure.

### 4.2 Get Resource Details

**Endpoint:** `GET /api/resources/<resource_id>`

Example:

```text
GET /api/resources/1
```

Successful response: `200 OK`

```json
{
  "resource": {
    "id": 1,
    "name": "Main Turf",
    "kind": "Sports",
    "description": "Sports facility",
    "opens_at": "06:00",
    "closes_at": "22:00",
    "is_active": true
  }
}
```

If the resource does not exist or is inactive:

- Status: `404 Not Found`
- Error code: `RESOURCE_NOT_FOUND`

### 4.3 Check Availability

**Endpoint:**

`GET /api/resources/<resource_id>/availability?date=YYYY-MM-DD`

Example:

```text
GET /api/resources/1/availability?date=2026-12-23
```

The date must use the `YYYY-MM-DD` format.

Successful response: `200 OK`

```json
{
  "resource": {
    "id": 1,
    "name": "Main Turf"
  },
  "date": "2026-12-23",
  "slots": [
    {
      "starts_at": "2026-12-23T06:00:00+05:30",
      "ends_at": "2026-12-23T06:30:00+05:30",
      "status": "free",
      "mine": false
    },
    {
      "starts_at": "2026-12-23T06:30:00+05:30",
      "ends_at": "2026-12-23T07:00:00+05:30",
      "status": "booked",
      "mine": true
    }
  ]
}
```

Each slot contains:

- `starts_at`: Slot start timestamp.
- `ends_at`: Slot end timestamp.
- `status`: `past`, `booked`, or `free`.
- `mine`: Whether the overlapping booking belongs to the current user.

Possible errors:

| Status | Error code | Description |
|---|---|---|
| 400 | `INVALID_DATE` | Missing or incorrectly formatted date |
| 400 | `DATE_OUT_OF_RANGE` | Date is outside the permitted range |
| 404 | `RESOURCE_NOT_FOUND` | Resource does not exist or is inactive |

The requested date must be today or within the next 14 days.

## 5. Booking Endpoints

All booking endpoints require authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/bookings` | Create a booking |
| GET | `/api/bookings/mine` | View current user's bookings |
| POST | `/api/bookings/<booking_id>/cancel` | Cancel a booking |

### 5.1 Create Booking

**Endpoint:** `POST /api/bookings`

Request body:

```json
{
  "resource_id": 1,
  "start": "2026-12-23T18:00:00+05:30",
  "end": "2026-12-23T19:00:00+05:30"
}
```

Required fields:

- `resource_id`: Integer representing the resource ID.
- `start`: ISO 8601 datetime string with a timezone offset.
- `end`: ISO 8601 datetime string with a timezone offset.

Successful response: `201 Created`

```json
{
  "message": "Booking created successfully.",
  "booking": {
    "id": 1,
    "resource_id": 1,
    "starts_at": "2026-12-23T18:00:00+05:30",
    "ends_at": "2026-12-23T19:00:00+05:30",
    "status": "confirmed"
  }
}
```

The response illustrates the exact JSON structure. The timestamp offset is determined by the database-returned datetime.

Possible errors:

| Status | Error code | Description |
|---|---|---|
| 400 | `INVALID_INPUT` | Invalid or missing request fields |
| 401 | `UNAUTHORIZED` | Authentication required |
| 404 | `RESOURCE_NOT_FOUND` | Resource does not exist or is inactive |
| 409 | `limit_reached` | Maximum of three upcoming confirmed bookings reached |
| 409 | `slot_taken` | Requested time overlaps an existing confirmed booking |
| 409 | `deadlock` | Database deadlock; retry the request |

A `slot_taken` response may also include `detected_by` when the exclusion constraint detects the conflict.

Example:

```json
{
  "error": {
    "code": "slot_taken",
    "message": "This resource is already booked for the requested time.",
    "detected_by": "constraint"
  }
}
```

### 5.2 View My Bookings

**Endpoint:** `GET /api/bookings/mine`

Returns all bookings belonging to the currently authenticated user, ordered by creation time in descending order.

Successful response: `200 OK`

```json
{
  "bookings": [
    {
      "id": 1,
      "user_id": 1,
      "resource_id": 1,
      "resource_name": "Main Turf",
      "starts_at": "Booking start datetime",
      "ends_at": "Booking end datetime",
      "status": "confirmed",
      "created_at": "Booking creation datetime",
      "can_cancel": true
    }
  ]
}
```

The `can_cancel` field indicates whether the booking is confirmed and has not yet started.

The user ID is obtained from the authenticated session, not from client-provided input.

### 5.3 Cancel Booking

**Endpoint:** `POST /api/bookings/<booking_id>/cancel`

Example:

```text
POST /api/bookings/1/cancel
```

No request body is required.

Successful response: `200 OK`

```json
{
  "message": "Booking cancelled successfully.",
  "booking": {
    "id": 1,
    "resource_id": 1,
    "starts_at": "Booking start datetime",
    "ends_at": "Booking end datetime",
    "status": "cancelled",
    "cancelled_at": "Cancellation datetime"
  }
}
```

Possible errors:

| Status | Error code | Description |
|---|---|---|
| 401 | `UNAUTHORIZED` | Authentication required |
| 403 | `forbidden` | Booking belongs to another user |
| 404 | `booking_not_found` | Booking does not exist |
| 409 | `already_cancelled` | Booking has already been cancelled |
| 409 | `already_started` | Booking has already started |
| 409 | `booking_not_cancellable` | Booking cannot be cancelled |

Only the owner of an eligible confirmed booking can cancel it.

## 6. Admin Endpoint

The admin endpoint requires authentication and the `admin` role.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/api/admin/bookings` | View all bookings | Admin only |

### 6.1 View All Bookings

**Endpoint:** `GET /api/admin/bookings`

Returns up to 200 bookings ordered by creation time in descending order.

Successful response: `200 OK`

```json
{
  "bookings": [
    {
      "id": 1,
      "user_id": 1,
      "user_name": "Harry",
      "user_email": "harry@example.com",
      "resource_id": 1,
      "resource_name": "Main Turf",
      "starts_at": "Booking start datetime",
      "ends_at": "Booking end datetime",
      "status": "confirmed",
      "created_at": "Booking creation datetime",
      "cancelled_at": null
    }
  ]
}
```

Possible errors:

| Status | Error code | Description |
|---|---|---|
| 401 | `UNAUTHORIZED` | Authentication required |
| 403 | `FORBIDDEN` | Administrator access required |

## 7. Booking Rules

The booking creation process validates the following conditions:

1. The resource must exist and be active.
2. The start timestamp must be earlier than the end timestamp.
3. Booking times must follow the permitted half-hour grid.
4. Bookings must not be in the past.
5. Bookings must fall within the permitted booking window.
6. Bookings must fall within the resource's operating hours.
7. A user can have a maximum of three upcoming confirmed bookings.
8. Confirmed bookings for the same resource cannot overlap.
9. Cancelled bookings do not block future bookings.

### 7.1 Overlap Prevention

The application uses resource row locking and PostgreSQL exclusion constraints to protect against simultaneous overlapping bookings.

The exclusion constraint provides database-level protection against overlapping confirmed bookings.

### 7.2 Half-Open Intervals

Booking intervals use the half-open interval format:

```text
[start, end)
```

This means the start time is included, while the end time is excluded.

For example:

```text
Booking A: 10:00 – 11:00
Booking B: 11:00 – 12:00
```

These bookings are adjacent and do not overlap.

## 8. Date and Time Format

The application uses Indian Standard Time (IST), UTC+05:30, for its booking calculations.

Datetime inputs must follow ISO 8601 and include a timezone offset.

Example:

```text
2026-12-23T18:00:00+05:30
```

Datetime inputs without a timezone offset are rejected.

Date-only values use:

```text
YYYY-MM-DD
```

Example:

```text
2026-12-23
```

Resource opening and closing times use:

```text
HH:MM
```

Example:

```text
06:00
```

**Response timestamp note:** Availability timestamps are constructed in IST. Booking creation and cancellation serialize database-returned timestamps using `isoformat()`. Booking-list and admin-list endpoints return database datetime values through Flask's JSON serialization. Therefore, timestamp response formatting is not explicitly normalized to `+05:30` by every route.

## 9. Error Response Format

Application errors use a consistent JSON structure.

Example:

```json
{
  "error": {
    "code": "UNAUTHORIZED",
    "message": "Authentication required."
  }
}
```

Some errors include an additional `detected_by` field.

Example:

```json
{
  "error": {
    "code": "slot_taken",
    "message": "This resource is already booked for the requested time.",
    "detected_by": "constraint"
  }
}
```

Common HTTP status codes:

| Status | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 204 | Successful request with no response body |
| 400 | Invalid request |
| 401 | Authentication required |
| 403 | Permission denied |
| 404 | Resource not found |
| 405 | HTTP method not allowed |
| 409 | Conflict |
| 500 | Internal server error |

## 10. Health Check

**Endpoint:** `GET /api/health`

This public endpoint checks database connectivity by executing a simple database query.

Successful response: `200 OK`

```json
{
  "db": "ok",
  "status": "ok"
}
```

## 11. Technology Stack

- **Backend:** Python and Flask
- **Database:** PostgreSQL
- **Database Driver:** pg8000
- **Authentication:** Flask session-based authentication
- **Password Security:** Werkzeug password hashing
- **Concurrency Protection:** PostgreSQL row locking and exclusion constraints
- **Timezone:** Indian Standard Time (UTC+05:30)
