
import { fmtDay, fmtRange } from "../lib/time.js";

export default function BookingPanel({
    selectedStart,
    selectedEnd,
    submitting,
    onSubmit
}) {
    const hasSelection = selectedStart !== null && selectedEnd !== null;

    const duration = hasSelection
        ? (
            new Date(selectedEnd.end).getTime() -
            new Date(selectedStart.start).getTime()
        ) / 60000
        : 0;

    const durationText = duration >= 60
        ? `${duration / 60} hour${duration === 60 ? "" : "s"}`
        : `${duration} minutes`;

    return (
        <section
            className="booking-panel"
            aria-busy={submitting}
        >
            <h2>Booking Summary</h2>

            <div aria-live="polite">
                {hasSelection ? (
                    <>
                        <p>
                            <strong>Date:</strong>{" "}
                            {fmtDay(selectedStart.start)}
                        </p>

                        <p>
                            <strong>Time:</strong>{" "}
                            {fmtRange(selectedStart.start, selectedEnd.end)}
                            {" "}IST
                        </p>

                        <p>
                            <strong>Duration:</strong>{" "}
                            {durationText}
                        </p>
                    </>
                ) : (
                    <p>Select an available slot to begin booking.</p>
                )}
            </div>

            <button
                type="button"
                disabled={!hasSelection || submitting}
                onClick={onSubmit}
            >
                {submitting ? "Booking..." : "Book"}
            </button>
        </section>
    );
}
