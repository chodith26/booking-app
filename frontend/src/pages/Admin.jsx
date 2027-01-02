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
            return <p>You do not have access</p>;
        }

        return (
            <section>
                <p>{error.message}</p>
                <button onClick={reload}>Retry</button>
            </section>
        );
    }

    if (!data.bookings || data.bookings.length === 0) {
        return <p>No bookings found.</p>;
    }

    return (
        <section>
            <h1>Admin Dashboard</h1>

            <h2>All Bookings</h2>

            {data.bookings.length === 200 && (
                <p>Showing the latest 200 bookings.</p>
            )}
            <div className="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Booking ID</th>
                            <th>User Name</th>
                            <th>Email</th>
                            <th>Resource</th>
                            <th>Time</th>
                            <th>Status</th>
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
        </section>
    );
}