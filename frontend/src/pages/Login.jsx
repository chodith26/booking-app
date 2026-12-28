import { useState } from "react";
import { useAuth } from "../auth.jsx";

export default function LoginForm({ onSwitchToRegister }) {
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [serverError, setServerError] = useState("");

  const [loading, setLoading] = useState(false);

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

  return (
    <form onSubmit={handleSubmit} noValidate>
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

      <p>
        Don't have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToRegister}
        >
          Register
        </button>
      </p>
    </form>
  );
}