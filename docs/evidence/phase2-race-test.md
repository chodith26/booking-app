# Phase 2 — Two-Browser Race Test

**Date:** 2 January 2027

## Test scenario

Two different users attempted to book the same resource and time slot using separate browser sessions.

## Test results

| Test | Expected result | Actual result |
|---|---|---|
| First booking request | Booking succeeds | Booking created successfully |
| Second booking request | HTTP 409 Conflict | HTTP 409 Conflict received |
| Conflict message | Clear error message | "This resource is already booked for the requested time." |
| Refresh availability | Slot shown as booked | Slot shown as booked |

## Conclusion

**Result: PASS**

Only one booking was successfully created. The second booking request was rejected, and the frontend displayed the conflict message correctly.

The two-browser race test confirms that duplicate bookings are prevented and conflicts are handled correctly.