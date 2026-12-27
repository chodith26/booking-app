import { useState, useEffect } from "react";

function App() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let ignore = false;

    async function fetchHealth() {
      try {
        const response = await fetch("/api/health");

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (!ignore) {
          setHealth(data);
        }
      } catch (err) {
        if (!ignore) {
          setError(err.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    fetchHealth();

    return () => {
      ignore = true;
    };
  }, []);

  return (
    <div>
      <h1>Booking System</h1>

      {loading && <p>Loading...</p>}

      {!loading && error && <p>Error: {error}</p>}

      {!loading && !error && (
        <pre>{JSON.stringify(health, null, 2)}</pre>
      )}
    </div>
  );
}

export default App;
