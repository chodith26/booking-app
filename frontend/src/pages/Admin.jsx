
import { useApi } from "../lib/hooks.js";
import { adminBookings } from "../api.js";
import { fmtRange } from "../lib/time.js";

export default function Admin() {
    const {
        data,
        error,
        loading,
        reload
    } = useApi(adminBookings);

    if (loading) {
        return <p>Loading bookings...</p>;
    }

    if (error) {
        if (error.status === 403) {
            return (
                <main>
                    <p role="alert">You do not have access.</p>
                </main>
            );
        }

        return (
            <main>
                <p role="alert">{error.message}</p>

                <button type="button" onClick={reload}>
                    Retry
                </button>
            </main>
        );
    }

    if (!data.bookings || data.bookings.length === 0) {
        return (
            <main>
                <h1>Admin Dashboard</h1>
                <p>No bookings found.</p>
            </main>
        );
    }

    return (
        <main>
            <h1>Admin Dashboard</h1>

            <h2>All Bookings</h2>

            {data.bookings.length === 200 && (
                <p>Showing the latest 200 bookings.</p>
            )}

            <div className="table-container">
                <table aria-label="All bookings">
                    <thead>
                        <tr>
                            <th scope="col">Booking ID</th>
                            <th scope="col">User Name</th>
                            <th scope="col">Email</th>
                            <th scope="col">Resource</th>
                            <th scope="col">Time</th>
                            <th scope="col">Status</th>
                        </tr>
                    </thead>

                    <tbody>
                        {data.bookings.map((booking) => (
                            <tr key={booking.id}>
                                <td>{booking.id}</td>
                                <td>{booking.user_name}</td>
                                <td>{booking.user_email}</td>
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
        </main>
    );
}
