import assert from "node:assert/strict";
import {
    todayIST,
    addDays,
    toIso,
    fmtTime,
    fmtDay,
    fmtRange,
} from "./time.js";

// todayIST() — IST date boundaries
assert.equal(
    todayIST(new Date("2026-12-23T20:00:00Z")),
    "2026-12-24"
);

assert.equal(
    todayIST(new Date("2026-12-31T19:00:00Z")),
    "2027-01-01"
);

// addDays() — year boundaries
assert.equal(addDays("2026-12-31", 1), "2027-01-01");
assert.equal(addDays("2027-03-01", -1), "2027-02-28");

// addDays() — leap years
assert.equal(addDays("2028-02-28", 1), "2028-02-29");
assert.equal(addDays("2028-03-01", -1), "2028-02-29");
assert.equal(addDays("2027-02-28", 1), "2027-03-01");

// toIso() — IST offset
assert.equal(
    new Date(toIso("2027-01-10", "18:30")).toISOString(),
    "2027-01-10T13:00:00.000Z"
);

// fmtTime() — IST formatting
assert.ok(
    fmtTime("2027-01-10T13:00:00Z").includes("6:30")
);

// fmtDay() and fmtRange()
assert.equal(
    fmtDay("2027-01-10T13:00:00Z"),
    "10 Jan 2027"
);

assert.equal(
    fmtRange("2027-01-10T13:00:00Z", "2027-01-10T14:00:00Z"),
    "6:30 pm – 7:30 pm"
);

console.log("All time helper tests passed!");