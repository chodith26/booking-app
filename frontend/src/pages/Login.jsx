import { useState } from "react";
import { useAuth } from "../auth.jsx";

// TODO: demo admin: Phase 3 Day 39
const DEMO_EMAIL = "demo@example.com";
const DEMO_PASSWORD = "demo-user-123";

export default function LoginForm() {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [serverError, setServerError] = useState("");

  const [loading, setLoading] = useState(false);

  const [demoLoading, setDemoLoading] = useState(false);
  const [demoError, setDemoError] = useState("");

  function validateEmail(value) {
    if (!value.includes("@")) {
      return "Email must contain @.";
    }
    return "";
  }

  function validatePassword(value) {
    if (value.length < 8 || value.length > 128) {
      return "Password must be between 8 and 128 characters.";
    }
    return "";
  }

  function handleEmailBlur() {
    setEmailError(validateEmail(email));
  }

  function handlePasswordBlur() {
    setPasswordError(validatePassword(password));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setServerError("");

    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);

    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    if (nextEmailError || nextPasswordError) {
      return;
    }

    setLoading(true);

    try {
      await login(email, password);
      // App.jsx will handle the redirect.
    } catch (error) {
      if (error.status === 401) {
        setServerError("Wrong email or password");
      } else if (error.status === 400) {
        setServerError(error.message);
      } else if (
        error.code === "network" ||
        error.status === 0 ||
        error.status === 502
      ) {
        setServerError(
          "Cannot connect to the server. Please check your connection and try again."
        );
      } else {
        setServerError("Something went wrong. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleDemoLogin() {
      setDemoError("");
      setDemoLoading(true);

      try {
          await login(DEMO_EMAIL, DEMO_PASSWORD);
          // App.jsx will handle the redirect.
      } catch (error) {
          if (error.status === 401) {
              setDemoError(
                  "Demo login failed. Please check the seeded credentials."
              );
          } else if (
              error.code === "network" ||
              error.status === 0 ||
              error.status === 502
          ) {
              setDemoError(
                  "Cannot connect to the server. Please try again."
              );
          } else {
              setDemoError(
                  "Something went wrong with demo login. Please try again."
              );
          }
      } finally {
          setDemoLoading(false);
      }
  }

  return (
   <main>
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      <h2>Login</h2>

      {serverError && (
        <p role="alert" style={{ color: "red" }}>
          {serverError}
        </p>
      )}

      <div>
        <label htmlFor="email">Email</label>

        <input
          id="email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => {
            setEmail(e.target.value);
            setEmailError("");
            setServerError("");
          }}
          onBlur={handleEmailBlur}
          aria-invalid={Boolean(emailError)}
          aria-describedby={emailError ? "email-error" : undefined}
        />

        {emailError && (
          <p id="email-error" role="alert">
            {emailError}
          </p>
        )}
      </div>

      <div>
        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => {
            setPassword(e.target.value);
            setPasswordError("");
            setServerError("");
          }}
          onBlur={handlePasswordBlur}
          aria-invalid={Boolean(passwordError)}
          aria-describedby={passwordError ? "password-error" : undefined}
        />

        {passwordError && (
          <p id="password-error" role="alert">
            {passwordError}
          </p>
        )}
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Signing in..." : "Log in"}
      </button>
      
      <button
          type="button"
          onClick={handleDemoLogin}
          disabled={loading || demoLoading}
      >
          {demoLoading ? "Signing in..." : "Try demo user"}
      </button>

      {demoError && (
          <p role="alert" style={{ color: "red" }}>
              {demoError}
          </p>
      )}

      <p>Demo credentials:</p>
      <p>Email: {DEMO_EMAIL}</p>
      <p>Password: {DEMO_PASSWORD}</p>

      <p>
        Don't have an account?{" "}
        <a href="#/register">Register</a>
      </p>
    </form>
   </main>
  );
}