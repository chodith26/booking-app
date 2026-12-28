import { useState } from "react";
import { useAuth } from "../auth.jsx";

export default function RegisterForm({ onSwitchToLogin }) {
  const { register } = useAuth();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [nameError, setNameError] = useState("");
  const [emailError, setEmailError] = useState("");
  const [passwordError, setPasswordError] = useState("");

  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  // Validation functions
  function validateName(value) {
    if (value.length < 1 || value.length > 60) {
      return "Name must be between 1 and 60 characters.";
    }
    return "";
  }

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

  // Blur validation
  function handleNameBlur() {
    setNameError(validateName(name));
  }

  function handleEmailBlur() {
    setEmailError(validateEmail(email));
  }

  function handlePasswordBlur() {
    setPasswordError(validatePassword(password));
  }

  // Submit registration form
  async function handleSubmit(event) {
    event.preventDefault();

    setServerError("");

    const nextNameError = validateName(name);
    const nextEmailError = validateEmail(email);
    const nextPasswordError = validatePassword(password);

    setNameError(nextNameError);
    setEmailError(nextEmailError);
    setPasswordError(nextPasswordError);

    // Stop if validation fails
    if (nextNameError || nextEmailError || nextPasswordError) {
      return;
    }

    setLoading(true);

    try {
      await register(name, email, password);
    } catch (error) {
      if (error.status === 409 && error.code === "email_taken") {
        setEmailError("An account with this email already exists.");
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
      <h2>Create Account</h2>

      {serverError && (
        <p role="alert" style={{ color: "red" }}>
          {serverError}
        </p>
      )}

      {/* Name */}
      <div>
        <label htmlFor="name">Name</label>

        <input
          id="name"
          type="text"
          autoComplete="name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setNameError("");
            setServerError("");
          }}
          onBlur={handleNameBlur}
          aria-invalid={Boolean(nameError)}
          aria-describedby={nameError ? "name-error" : undefined}
        />

        {nameError && (
          <p id="name-error" role="alert">
            {nameError}
          </p>
        )}
      </div>

      {/* Email */}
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

      {/* Password */}
      <div>
        <label htmlFor="password">Password</label>

        <input
          id="password"
          type="password"
          autoComplete="new-password"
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
        {loading ? "Creating account..." : "Create account"}
      </button>

      <p>
        Already have an account?{" "}
        <button
          type="button"
          onClick={onSwitchToLogin}
        >
          Log in
        </button>
      </p>
    </form>
  );
}