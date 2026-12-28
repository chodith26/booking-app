import { useEffect, useState } from "react";
import { useAuth } from "./auth.jsx";

function App() {
    const { user, status, error, retrySession } = useAuth();
    const [slow, setSlow] = useState(false);

    // Show a wake-up message if loading takes more than 4 seconds
    useEffect(() => {
        if (status !== "loading") {
            setSlow(false);
            return;
        }

        const timer = setTimeout(() => {
            setSlow(true);
        }, 4000);

        return () => clearTimeout(timer);
    }, [status]);

    // Loading state
    if (status === "loading") {
        return (
            <main>
                <p>Checking session...</p>

                {slow && (
                    <p>
                        Waking up the free server.
                        The first load can take up to a minute.
                    </p>
                )}
            </main>
        );
    }

    // Server unavailable state
    if (status === "unavailable") {
        return (
            <main>
                <p>Cannot reach the server.</p>

                {error && <p>{error.message}</p>}

                <button onClick={retrySession}>
                    Try again
                </button>
            </main>
        );
    }

    // Ready state
    return (
        <main>
            {user ? (
                <p>Welcome, {user.name}!</p>
            ) : (
                <p>Not logged in.</p>
            )}
        </main>
    );
}

export default App;