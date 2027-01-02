import { useApi } from "../lib/hooks.js";
import { listResources } from "../api.js";
import { formatTime } from "../lib/time.js";
import { useAuth } from "../auth.jsx";

const DEMO_EMAIL = "demo@example.com";

export default function Resources() {
    const { user } = useAuth();
    const isDemoUser = user?.email === DEMO_EMAIL;

    const { data, error, loading, reload } = useApi(listResources);
    if (loading) {
        return <p>Loading resources...</p>;
    }

    if (error) {
        return (
            <main>
                <h2>Could not load resources</h2>
                <p>{error.message}</p>
                <button onClick={reload}>Retry</button>
            </main>
        );
    }

    if (!data || data.resources.length === 0) {
        return <p>No resources available.</p>;
    }

    return (
        <main>
            <h2>Available Resources</h2>

            {isDemoUser && (
                <section className="demo-info">
                    <h3>Welcome to the Demo!</h3>
                    <p>
                        This booking app is built with React, Flask and PostgreSQL.
                        Explore resources, reserve time slots and manage your bookings.
                    </p>
                    <p>
                        <a
                            href="https://github.com/chodith26/booking-app"
                            target="_blank"
                            rel="noreferrer"
                        >
                            View source code on GitHub
                        </a>
                    </p>
                </section>
            )}

            <div className="resource-list">
                {data.resources.map(resource => (
                    <article key={resource.id} className="resource-card">
                        <h3>{resource.name}</h3>

                        <p><strong>Type:</strong> {resource.kind}</p>

                        <p>{resource.description}</p>

                        <p>
                            <strong>Opening hours:</strong>{" "}
                            {formatTime(resource.opens_at)} - {formatTime(resource.closes_at)}
                        </p>

                        <a href={`#/resources/${resource.id}`}>
                            View details
                        </a>
                    </article>
                ))}
            </div>
        </main>
    );
}