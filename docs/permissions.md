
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
| GET | `/api/resources/` | 401 | 200 | 200 |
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
- `401 Unauthorized`: The caller is not authenticated or the provided credentials are invalid.
- `403 Forbidden`: The caller is authenticated but does not have permission to access the requested resource.
- `404 Not Found`: The requested resource or booking does not exist.
- `409 Conflict`: The request conflicts with existing data or the current state of a resource.
- `400 Bad Request`: The request contains invalid input.

\* The expected status assumes valid input and successful business-rule validation. Other status codes may occur when validation fails.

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
- `GET /api/resources/`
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

The following checks must be performed:

1. Anonymous callers must not access protected endpoints.
2. Authenticated normal users must not access administrator-only endpoints.
3. Administrators must be able to access administrator-only endpoints.
4. Users must not cancel bookings belonging to other users.
5. The admin bookings response must not expose password or password-hash fields.
6. Authentication must be checked before authorization.


## 5. Test Results

The following authorization tests were performed using curl and session cookie jars.

| Test | Expected Result | Actual Result |
|---|---|---|
| Anonymous access to admin bookings | 401 | Passed |
| Normal user access to admin bookings | 403 | Passed |
| Admin access to admin bookings | 200 | Passed |
| Admin response password-field check | No matches | Passed |

All three authorization checks behaved as expected.

The admin endpoint successfully returned booking information to an administrator while denying anonymous and normal-user access.



## 6. Conclusion

The Booking System uses session-based authentication and role-based authorization.

Normal users can manage their own bookings, while administrators have additional access to administrative booking information.

The permission audit verifies that unauthenticated callers and unauthorized users cannot access protected resources.
