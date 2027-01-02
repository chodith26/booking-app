
import { useEffect, useState } from "react";
import { useApi } from "../lib/hooks.js";
import { formatTime, todayIST, addDays } from "../lib/time.js";
import { useRoute, navigate } from "../router.js";
import SlotGrid from "../components/SlotGrid.jsx";
import { getResource, getAvailability, createBooking } from "../api.js";
import BookingPanel from "../components/BookingPanel.jsx";

// Frontend convenience limit; the server remains the authority.
const MAX_SLOTS = 4;

function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }

    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));

    return (
        date.getUTCFullYear() === year &&
        date.getUTCMonth() === month - 1 &&
        date.getUTCDate() === day
    );
}

export default function ResourceDetail() {
    const { params, query } = useRoute();
    const resourceId = Number(params.id);

    const today = todayIST();
    const maxDate = addDays(today, 14);

    const rawDate = query.get("date");

    const validDate =
        rawDate &&
        isValidDate(rawDate) &&
        rawDate >= today &&
        rawDate <= maxDate;

    const selectedDate = validDate ? rawDate : today;

    const {
        data,
        error,
        loading,
        reload
    } = useApi(getResource, resourceId);

    const {
        data: availability,
        error: availabilityError,
        loading: availabilityLoading,
        reload: reloadAvailability
    } = useApi(getAvailability, resourceId, selectedDate);

    const [selectedStart, setSelectedStart] = useState(null);
    const [selectedEnd, setSelectedEnd] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [bookingMessage, setBookingMessage] = useState("");

    // Clear selection whenever resource or date changes.
    useEffect(() => {
        setSelectedStart(null);
        setSelectedEnd(null);
    }, [resourceId, selectedDate]);

    // Replace invalid or out-of-range URL dates with today.
    useEffect(() => {
        if (rawDate && !validDate) {
            navigate(`/resources/${resourceId}?date=${today}`);
        }
    }, [rawDate, validDate, resourceId, today]);

    function changeDate(date) {
        navigate(`/resources/${resourceId}?date=${date}`);
    }

    function handleSlotClick(slot) {
        if (!availability || availabilityLoading) {
            return;
        }

        const slots = availability.slots;

        const clickedIndex = slots.findIndex(
            item => item.start === slot.start
        );

        if (clickedIndex === -1 || slot.state !== "free") {
            return;
        }

        // First click: select one slot.
        if (!selectedStart || !selectedEnd) {
            setSelectedStart(slot);
            setSelectedEnd(slot);
            return;
        }

        const startIndex = slots.findIndex(
            item => item.start === selectedStart.start
        );

        const endIndex = slots.findIndex(
            item => item.start === selectedEnd.start
        );

        // Clicking inside or before the current selection resets it.
        if (clickedIndex <= endIndex) {
            setSelectedStart(slot);
            setSelectedEnd(slot);
            return;
        }

        // Get every slot from the selected start through the clicked slot.
        const selectedSlots = slots.slice(startIndex, clickedIndex + 1);

        // Prevent ranges that cross booked or past slots.
        const allFree = selectedSlots.every(
            item => item.state === "free"
        );

        // Prevent selecting more than the allowed four slots.
        if (!allFree || selectedSlots.length > MAX_SLOTS) {
            return;
        }

        setSelectedEnd(slot);
    }

    async function handleBooking() {
        if (submitting) return;

        if (!selectedStart || !selectedEnd) return;

        setSubmitting(true);
        setBookingMessage("");

        try {
            await createBooking({
                resource_id: resourceId,
                start: selectedStart.start,
                end: selectedEnd.end
            });

            setBookingMessage("Booking successful!");

            setSelectedStart(null);
            setSelectedEnd(null);

            reloadAvailability();
        } catch (err) {
            setBookingMessage(err.message);
        } finally {
            setSubmitting(false);
        }
    }

    if (!Number.isInteger(resourceId) || resourceId <= 0) {
        return <p>Invalid resource ID.</p>;
    }

    if (loading) {
        return <p>Loading resource...</p>;
    }

    if (error) {
        return (
            <main>
                <h2>Could not load resource</h2>
                <p>{error.message}</p>
                <button type="button" onClick={reload}>
                    Retry
                </button>
            </main>
        );
    }

    if (!data || !data.resource) {
        return <p>Resource not found.</p>;
    }

    const resource = data.resource;

    return (
        <main>
            <button type="button" onClick={() => navigate("/")}>
                Back to resources
            </button>

            <article className="resource-card">
                <h2>{resource.name}</h2>

                <p>
                    <strong>Type:</strong> {resource.kind}
                </p>

                <p>{resource.description}</p>

                <p>
                    <strong>Opening hours:</strong>{" "}
                    {formatTime(resource.opens_at)} -{" "}
                    {formatTime(resource.closes_at)}
                </p>
            </article>

            <section>
                <h2>Check Availability</h2>

                <label htmlFor="booking-date">Select date:</label>

                <input
                    id="booking-date"
                    type="date"
                    min={today}
                    max={maxDate}
                    value={selectedDate}
                    onChange={event => changeDate(event.target.value)}
                />

                <div className="date-navigation">
                    <button
                        type="button"
                        disabled={selectedDate <= today}
                        onClick={() =>
                            changeDate(addDays(selectedDate, -1))
                        }
                    >
                        Previous day
                    </button>

                    <button
                        type="button"
                        disabled={selectedDate >= maxDate}
                        onClick={() =>
                            changeDate(addDays(selectedDate, 1))
                        }
                    >
                        Next day
                    </button>
                </div>

                <div className="booking-layout">
                    <div className="availability-content">
                        {availabilityLoading && !availability && (
                            <p>Loading slots...</p>
                        )}

                        {availabilityError && (
                            <div role="alert">
                                <p>
                                    Could not load availability:{" "}
                                    {availabilityError.message}
                                </p>

                                <button
                                    type="button"
                                    onClick={reloadAvailability}
                                >
                                    Retry
                                </button>
                            </div>
                        )}

                        {availability && !availabilityError && (
                            <div>
                                {availabilityLoading && (
                                    <p>Updating slots...</p>
                                )}

                                <div
                                    className={
                                        availabilityLoading ? "slots-dimmed" : ""
                                    }
                                    aria-busy={availabilityLoading}
                                >
                                    {availability.slots.length === 0 ? (
                                        <p>No slots available for this date.</p>
                                    ) : (
                                        <SlotGrid
                                            slots={availability.slots}
                                            onSlotClick={handleSlotClick}
                                            selectedStart={selectedStart}
                                            selectedEnd={selectedEnd}
                                        />
                                    )}
                                </div>
                            </div>
                        )}
                    </div>

                    <aside className="booking-panel-container">
                        {bookingMessage && (
                            <p role="status">{bookingMessage}</p>
                        )}

                        <BookingPanel
                            selectedStart={selectedStart}
                            selectedEnd={selectedEnd}
                            submitting={submitting}
                            onSubmit={handleBooking}
                        />
                    </aside>
                </div>
            </section>
        </main>
    );
}
