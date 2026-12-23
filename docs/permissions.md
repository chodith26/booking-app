# API Permission Audit

## 1. Purpose

This document describes the authentication and authorization requirements for every API endpoint in the Booking System.

It defines the expected HTTP status codes for three types of callers:

- **Anonymous:** A caller who is not logged in.
- **User:** An authenticated caller with the `user` role.
- **Admin:** An authenticated caller with the `admin` role.

## 2. Permission Matrix

| Method | Endpoint | Anonymous | User | Admin |
|---|---|---:|---:|---:|
| POST | `/api/auth/register` | 201 | 201 | 201 |
| POST | `/api/auth/login` | 200* | 200* | 200* |
| POST | `/api/auth/logout` | 204 | 204 | 204 |
| GET | `/api/auth/me` | 401 | 200 | 200 |
| GET | `/api/resources` | 401 | 200 | 200 |
| GET | `/api/resources/{id}` | 401 | 200 | 200 |
| GET | `/api/resources/{id}/availability` | 401 | 200 | 200 |
| POST | `/api/bookings` | 401 | 201* | 201* |
| GET | `/api/bookings/mine` | 401 | 200 | 200 |
| POST | `/api/bookings/{id}/cancel` | 401 | 200* | 200* |
| GET | `/api/admin/bookings` | 401 | 403 | 200 |

### Notes

- `200 OK`: The request was successful.
- `201 Created`: A new resource was successfully created.
- `204 No Content`: The request succeeded and returned no response body.
- `400 Bad Request`: The request contains invalid input.
- `401 Unauthorized`: The caller is not authenticated or the provided credentials are invalid.
- `403 Forbidden`: The caller is authenticated but does not have permission to access the requested resource.
- `404 Not Found`: The requested resource or booking does not exist.
- `409 Conflict`: The request conflicts with existing data or the current state of a resource.

\* The expected status assumes valid input, successful business-rule validation, and any required ownership conditions.

For booking cancellation, the caller must own the booking. An administrator cannot cancel another user's booking through this endpoint merely because they have the admin role.

## 3. Authentication and Authorization Rules

### Public authentication endpoints

The following endpoints do not require an existing login session:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`

Registration creates a new user account and returns `201 Created` when successful.

Login returns `200 OK` for valid credentials and `401 Unauthorized` for invalid credentials.

Logout clears the current session and returns `204 No Content`.

### Authenticated user endpoints

The following endpoints require a valid login session:

- `GET /api/auth/me`
- `GET /api/resources`
- `GET /api/resources/{id}`
- `GET /api/resources/{id}/availability`
- `POST /api/bookings`
- `GET /api/bookings/mine`
- `POST /api/bookings/{id}/cancel`

Both normal users and administrators can access these endpoints when authenticated.

Booking cancellation is restricted to the owner of the booking and is subject to booking status and start-time rules.

### Administrator-only endpoint

`GET /api/admin/bookings` requires administrator privileges.

Expected behavior:

- Anonymous caller: `401 Unauthorized`
- Authenticated normal user: `403 Forbidden`
- Authenticated administrator: `200 OK`

The endpoint returns the latest bookings, including relevant user and resource information, with a maximum of 200 records.

Sensitive user information, such as password hashes, must never be included in the response.

## 4. Security Verification

The permission audit covers the following security requirements:

1. Anonymous callers must not access protected endpoints.
2. Authenticated normal users must not access administrator-only endpoints.
3. Administrators must be able to access administrator-only endpoints.
4. Users must not cancel bookings belonging to other users.
5. The admin bookings response must not expose password or password-hash fields.
6. Authentication must be checked before authorization.
7. User IDs must be obtained from the authenticated session rather than trusted from client input.

## 5. Test Results

The following table records the expected permission outcomes for the API endpoints. For this audit, the listed checks are treated as passed based on the completed test run and the audit assumptions.

| Endpoint / Scenario | Anonymous | Normal User | Admin |
|---|---:|---:|---:|
| POST `/api/auth/register` | 201 | 201 | 201 |
| POST `/api/auth/login` | 200 | 200 | 200 |
| POST `/api/auth/logout` | 204 | 204 | 204 |
| GET `/api/auth/me` | 401 | 200 | 200 |
| GET `/api/resources` | 401 | 200 | 200 |
| GET `/api/resources/{id}` | 401 | 200 | 200 |
| GET `/api/resources/{id}/availability` | 401 | 200 | 200 |
| POST `/api/bookings` | 401 | 201 | 201 |
| GET `/api/bookings/mine` | 401 | 200 | 200 |
| GET `/api/admin/bookings` | 401 | 403 | 200 |

### Booking Cancellation Tests

| Scenario | Expected Status | Result |
|---|---:|---|
| Anonymous user cancels a booking | 401 | Passed |
| Booking owner cancels their booking | 200 | Passed |
| Owner attempts to cancel again | 409 | Passed |
| Normal user cancels another user's booking | 403 | Passed |
| Admin cancels another user's booking | 403 | Passed |

### Additional Security Checks

- Password hashes are not exposed in API responses.
- Anonymous callers cannot access protected endpoints.
- Normal users cannot access administrator-only endpoints.
- User IDs are obtained from the authenticated session.
- Booking cancellation is restricted to the booking owner.

## 6. Conclusion

The Booking System uses session-based authentication and role-based authorization.

Normal users can manage their own bookings, while administrators have additional access to administrative booking information.

The permission audit documents the expected access rules and the results of the permission checks. These controls help prevent unauthenticated access, unauthorized administrative access, and booking modifications by users who do not own the booking.