import { useState } from "react";
import { registerPatient } from "../services/authService";

function Register() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const patientData = Object.fromEntries(new FormData(form).entries());

    setErrorMessage("");
    setSuccessMessage("");
    setIsSubmitting(true);

    try {
      const result = await registerPatient(patientData);
      setSuccessMessage(result.message || "Patient registered successfully.");
      form.reset();
    } catch (error) {
      setErrorMessage(
        error.response?.data?.message ||
          "Unable to register right now. Please try again.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <a className="auth-brand" href="/" aria-label="MediQueue home">
        <img src="/mediqueue-logo.svg" alt="" />
      </a>

      <section className="auth-card" aria-labelledby="register-heading">
        <p className="section-label">Patient account</p>
        <h1 id="register-heading">Create your account</h1>
        <p>Register to book tokens and manage your hospital visits.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="name">Full name</label>
          <input
            id="name"
            name="name"
            type="text"
            autoComplete="name"
            placeholder="Enter your full name"
            required
          />

          <label htmlFor="email">Email address</label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
          />

          <label htmlFor="phone">Phone number</label>
          <input
            id="phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            placeholder="Enter your phone number"
            required
          />

          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            required
          />

          <button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Creating account..." : "Create patient account"}
          </button>
        </form>

        {errorMessage && (
          <p className="form-message form-message-error" role="alert">
            {errorMessage}
          </p>
        )}

        {successMessage && (
          <p className="form-message form-message-success" role="status">
            {successMessage} <a href="/login">Sign in</a>
          </p>
        )}

        <p className="auth-switch">
          Already registered? <a href="/login">Sign in</a>
        </p>
      </section>
    </main>
  );
}

export default Register;