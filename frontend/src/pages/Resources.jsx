import { useApi } from "../lib/hooks.js";
import { listResources } from "../api.js";
import { formatTime } from "../lib/time.js";

export default function Resources() {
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