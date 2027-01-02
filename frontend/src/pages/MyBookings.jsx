
import { useState } from "react";
import { useApi } from "../lib/hooks.js";
import { myBookings, cancelBooking } from "../api.js";
import { fmtRange } from "../lib/time.js";
import { useAuth } from "../auth.jsx";

const DEMO_EMAIL = "demo@example.com";

export default function MyBookings() {
    const { user } = useAuth();

    const {
        data,
        error,
        loading,
        reload
    } = useApi(myBookings);

    const [clearing, setClearing] = useState(false);
    const [clearMessage, setClearMessage] = useState("");
    const [clearError, setClearError] = useState("");

    const isDemoUser = user?.email === DEMO_EMAIL;

    async function handleClearDemoBookings() {
        setClearing(true);
        setClearMessage("");
        setClearError("");

        const upcomingBookings = data.bookings.filter(booking =>
            booking.status === "confirmed" &&
            new Date(booking.starts_at).getTime() > Date.now()
        );

        let cancelledCount = 0;

        try {
            // Cancel bookings one at a time.
            for (const booking of upcomingBookings) {
                await cancelBooking(booking.id);
                cancelledCount++;
            }

            setClearMessage(
                `${cancelledCount} demo booking(s) cancelled successfully.`
            );
        } catch (err) {
            setClearError(
                `Cancelled ${cancelledCount} booking(s). ${err.message}`
            );
        } finally {
            reload();
            setClearing(false);
        }
    }

    if (loading) {
        return <p>Loading your bookings...</p>;
    }

    if (error) {
        return (
            <main>
                <h2>Could not load your bookings</h2>
                <p>{error.message}</p>

                <button type="button" onClick={reload}>
                    Retry
                </button>
            </main>
        );
    }

    const bookings = data?.bookings || [];

    const upcomingCount = bookings.filter(booking =>
        booking.status === "confirmed" &&
        new Date(booking.starts_at).getTime() > Date.now()
    ).length;

    return (
        <main>
            <h2>My Bookings</h2>

            {isDemoUser && (
                <section
                    className="demo-info"
                    aria-busy={clearing}
                >
                    <h3>Demo Account</h3>

                    <p>
                        You can clear your upcoming demo bookings
                        to try booking again.
                    </p>

                    <button
                        type="button"
                        onClick={handleClearDemoBookings}
                        disabled={clearing || upcomingCount === 0}
                    >
                        {clearing
                            ? "Clearing bookings..."
                            : "Clear my demo bookings"}
                    </button>

                    {clearMessage && (
                        <p role="status">{clearMessage}</p>
                    )}

                    {clearError && (
                        <p role="alert">{clearError}</p>
                    )}
                </section>
            )}

            {bookings.length === 0 ? (
                <p>You have no bookings yet.</p>
            ) : (
                <div className="table-container">
                    <table aria-label="My bookings">
                        <thead>
                            <tr>
                                <th scope="col">Booking ID</th>
                                <th scope="col">Resource</th>
                                <th scope="col">Time</th>
                                <th scope="col">Status</th>
                            </tr>
                        </thead>

                        <tbody>
                            {bookings.map(booking => (
                                <tr key={booking.id}>
                                    <td>{booking.id}</td>
                                    <td>{booking.resource_name}</td>
                                    <td>
                                        {fmtRange(
                                            booking.starts_at,
                                            booking.ends_at
                                        )}
                                    </td>
                                    <td>{booking.status}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </main>
    );
}
