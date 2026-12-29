import { useEffect, useState } from "react";
import { useAuth } from "./auth.jsx";
import { useRoute } from "./router.js";
import LoginForm from "./pages/Login.jsx";
import RegisterForm from "./pages/Register.jsx";
import NotFound from "./pages/NotFound.jsx";

const protectedPages = [
  "Resources",
  "ResourceDetail",
  "MyBookings",
  "Admin"
];

function App() {
  const {
    user,
    status,
    error,
    retrySession,
    logout
  } = useAuth();

  const route = useRoute();

  const [slow, setSlow] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutError, setLogoutError] = useState("");

  // Read the requested destination from the login URL.
  const nextPath = route.query.get("next");

  // Show wake-up message after 4 seconds.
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

  // Route guards.
  useEffect(() => {
    // Never redirect before the session check finishes.
    if (status !== "ready") {
      return;
    }

    // Guard 1: Unauthenticated users cannot access protected routes.
    if (!user && protectedPages.includes(route.page)) {
      const currentPath = window.location.hash.slice(1) || "/";

      const loginUrl =
        `#/login?next=${encodeURIComponent(currentPath)}`;

      // Replace history to prevent redirect loops with Back.
      window.location.replace(loginUrl);

      return;
    }

    // Guard 2: Logged-in users should not visit Login/Register.
    if (
      user &&
      (route.page === "Login" || route.page === "Register")
    ) {
      // Accept only destinations beginning with "/".
      // Prevent redirecting back to Login or Register.
      const destination =
        nextPath &&
        nextPath.startsWith("/") &&
        nextPath !== "/login" &&
        nextPath !== "/register"
          ? nextPath
          : "/";

      window.location.replace(`#${destination}`);
    }
  }, [
    status,
    user,
    route.page,
    route.path,
    nextPath
  ]);

  // Handle logout.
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

  // Loading state.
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

  // Server unavailable state.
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

  // Avoid briefly displaying a protected page or auth page
  // while the route guard is redirecting.
  const redirecting =
    status === "ready" &&
    (
      (!user && protectedPages.includes(route.page)) ||
      (
        user &&
        (route.page === "Login" || route.page === "Register")
      )
    );

  if (redirecting) {
    return (
      <main>
        <p>Redirecting...</p>
      </main>
    );
  }

  // Render the page that matches the current route.
  function renderPage() {
    switch (route.page) {
      case "Login":
        return <LoginForm />;

      case "Register":
        return <RegisterForm />;

      case "Resources":
        return (
          <main>
            <h2>Resources</h2>
            <p>Resource listing will be implemented soon.</p>
          </main>
        );

      case "ResourceDetail":
        return (
          <main>
            <h2>Resource Details</h2>
            <p>Resource ID: {route.params.id}</p>
            <p>Resource details will be implemented soon.</p>
          </main>
        );

      case "MyBookings":
        return (
          <main>
            <h2>My Bookings</h2>
            <p>Your bookings page will be implemented soon.</p>
          </main>
        );

      case "Admin":
        return (
          <main>
            <h2>Admin Dashboard</h2>
            <p>The admin page will be implemented soon.</p>
          </main>
        );

      default:
        return <NotFound />;
    }
  }

  return (
    <>
      {/* Navigation is available only to logged-in users. */}
      {user && (
        <nav aria-label="Main navigation">
          <a
            href="#/"
            aria-current={
              route.path === "/" || route.path.startsWith("/resources/")
                ? "page"
                : undefined
            }
          >
            Resources
          </a>

          {" | "}

          <a
            href="#/my-bookings"
            aria-current={
              route.path === "/my-bookings" ? "page" : undefined
            }
          >
            My Bookings
          </a>

          {" | "}

          {user.role === "admin" && (
            <>
              <a
                href="#/admin"
                aria-current={
                  route.path === "/admin" ? "page" : undefined
                }
              >
                Admin
              </a>

              {" | "}
            </>
          )}

          <span>Welcome, {user.name}</span>

          {" | "}

          <button
            onClick={handleLogout}
            disabled={loggingOut}
          >
            {loggingOut ? "Signing out..." : "Logout"}
          </button>
        </nav>
      )}

      {user && logoutError && (
        <p role="alert" style={{ color: "red" }}>
          {logoutError}
        </p>
      )}

      {renderPage()}
    </>
  );
}

export default App;