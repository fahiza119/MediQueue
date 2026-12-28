import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../services/authService";

function Login() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const navigate = useNavigate();

  // Check whether the session expired
  const sessionExpired =
    new URLSearchParams(window.location.search).get("session") === "expired";

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const credentials = Object.fromEntries(new FormData(form).entries());

    setErrorMessage("");
    setIsSubmitting(true);

    try {
      const result = await loginUser(credentials);

      // Save the login session
      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));

      // Choose the dashboard based on the user's role
      const dashboardPaths = {
        patient: "/patient/dashboard",
        receptionist: "/receptionist/dashboard",
        doctor: "/doctor/dashboard",
        admin: "/admin/dashboard",
      };

      const destination = dashboardPaths[result.user.role];

      if (!destination) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setErrorMessage("This account has an unsupported role.");
        return;
      }

      navigate(destination);
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to log in. Please try again."
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <Link className="auth-brand" to="/" aria-label="MediQueue home">
        <img src="/mediqueue-logo.svg" alt="" />
      </Link>

      <section className="auth-card" aria-labelledby="login-heading">
        <p className="section-label">Welcome back</p>
        <h1 id="login-heading">Sign in to MediQueue</h1>
        <p>Patients and hospital staff use the same sign-in page.</p>

        {/* Show this message after session expiry */}
        {sessionExpired && (
          <p className="form-message" role="status">
            Your session has expired. Please log in again.
          </p>
        )}

        <form onSubmit={handleSubmit}>
          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder="Enter your password"
            required
          />

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {errorMessage && (
          <p className="form-message form-message-error" role="alert">
            {errorMessage}
          </p>
        )}

        <p className="auth-switch">
          New patient? <Link to="/register">Create an account</Link>
        </p>
      </section>
    </main>
  );
}

export default Login;