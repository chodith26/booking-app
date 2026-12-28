import { useEffect, useState } from "react";
import { useAuth } from "./auth.jsx";
import LoginForm from "./pages/Login.jsx";
import RegisterForm from "./pages/Register.jsx";

function App() {
  const {
    user,
    status,
    error,
    retrySession,
    logout
  } = useAuth();

  const [slow, setSlow] = useState(false);

  // Temporary screen-switching flag
  const [showRegister, setShowRegister] = useState(false);

  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Show wake-up message after 4 seconds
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

  // Handle logout
  async function handleLogout() {
    setLoggingOut(true);
    setLogoutError("");

    try {
      await logout();
    } catch (error) {
      setLogoutError(
        error.message || "Could not log out. Please try again."
      );
    } finally {
      setLoggingOut(false);
    }
  }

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

  // Authenticated user: Welcome screen
  if (user) {
    return (
      <main>
        <h2>Welcome, {user.name}!</h2>

        {logoutError && (
          <p role="alert" style={{ color: "red" }}>
            {logoutError}
          </p>
        )}

        <button
          onClick={handleLogout}
          disabled={loggingOut}
        >
          {loggingOut ? "Signing out..." : "Logout"}
        </button>
      </main>
    );
  }

  // Unauthenticated user: Login or Register
  return (
    <main>
      {showRegister ? (
        <RegisterForm
          onSwitchToLogin={() => setShowRegister(false)}
        />
      ) : (
        <LoginForm
          onSwitchToRegister={() => setShowRegister(true)}
        />
      )}
    </main>
  );
}

export default App;