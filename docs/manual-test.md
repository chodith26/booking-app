# Phase 2 — Manual Test Checklist

**Date:** 2 January 2027

## 1. Authentication

- [x] Register with valid details.
- [x] Register with an existing email — duplicate email error appears.
- [x] Register with invalid details — validation works.
- [x] Login with valid credentials.
- [x] Login with invalid credentials — clear error appears.
- [x] Logout successfully.
- [x] Refresh while logged in — session survives.
- [x] Demo login works.

## 2. Routing and access control

- [x] Resources page loads.
- [x] Resource detail page loads.
- [x] My Bookings page loads.
- [x ] Admin page is accessible to an admin.
- [x] Normal user cannot access admin page.
- [x] Anonymous user is redirected from protected pages.
- [x] Invalid route displays Not Found.
- [x] Browser Back and Forward work.

## 3. Availability and booking

- [x] Past dates cannot be selected.
- [x] Future dates can be selected.
- [x] Available slot can be selected.
- [x] Booked and past slots are disabled.
- [x] Booking succeeds.
- [x] Successful booking appears in My Bookings.
- [x] Booking limit is enforced.
- [x] Booking conflict (409) displays a clear message.
- [x] Booking cancellation works.
- [x] Cancelled booking status is displayed correctly.

## 4. Error handling and admin

- [x] Availability loading state appears.
- [x] Availability error displays a useful message.
- [x] Backend/network failure displays an error.
- [x] Submit buttons are disabled during requests.
- [x] Admin can view bookings.
- [x] Normal user receives an access-denied response on admin page.

## 5. Responsive layout

- [x] Resources page works at mobile width.
- [x] Resource detail and booking panel work at mobile width.
- [x] My Bookings works at mobile width.
- [x] Admin page works at mobile width.

## Results

**Passed:** 35

**Failed:** 0

**Known issues:** None

**Overall result:** PASS