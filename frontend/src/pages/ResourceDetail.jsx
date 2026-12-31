
import { useEffect } from "react";
import { useApi } from "../lib/hooks.js";
import { getResource, getAvailability } from "../api.js";
import { formatTime, todayIST, addDays } from "../lib/time.js";
import { useRoute, navigate } from "../router.js";
import SlotGrid from "../components/SlotGrid.jsx";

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

    // Replace invalid or out-of-range URL dates with today.
    useEffect(() => {
        if (rawDate && !validDate) {
            navigate(`/resources/${resourceId}?date=${today}`);
        }
    }, [rawDate, validDate, resourceId, today]);

    function changeDate(date) {
        navigate(`/resources/${resourceId}?date=${date}`);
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
                <button onClick={reload}>Retry</button>
            </main>
        );
    }

    if (!data || !data.resource) {
        return <p>Resource not found.</p>;
    }

    const resource = data.resource;

    return (
        <main>
            <button onClick={() => navigate("/")}>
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
                    onChange={(event) => changeDate(event.target.value)}
                />

                <div>
                    <button
                        disabled={selectedDate <= today}
                        onClick={() =>
                            changeDate(addDays(selectedDate, -1))
                        }
                    >
                        Previous day
                    </button>

                    <button
                        disabled={selectedDate >= maxDate}
                        onClick={() =>
                            changeDate(addDays(selectedDate, 1))
                        }
                    >
                        Next day
                    </button>
                </div>

                {availabilityLoading && !availability && (
                    <p>Loading slots...</p>
                )}

                {availabilityError && (
                    <div>
                        <p>
                            Could not load availability: {availabilityError.message}
                        </p>

                        <button onClick={reloadAvailability}>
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
                            className={availabilityLoading ? "slots-dimmed" : ""}
                            aria-busy={availabilityLoading}
                        >
                            {availability.slots.length === 0 ? (
                                <p>No slots available for this date.</p>
                            ) : (
                                <SlotGrid slots={availability.slots} />
                            )}
                        </div>
                    </div>
                )}
            </section>
        </main>
    );
}
