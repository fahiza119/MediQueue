import { useState } from "react";
import { createStaff } from "../services/adminService";

function StaffAccountForm({ onCreated }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setBusy(true);
    setMessage("");
    setError("");

    try {
      const result = await createStaff(data);

      onCreated(result.user);
      setMessage(result.message);
      form.reset();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create account.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-management-card">
      <h2>Create staff account</h2>

      <form onSubmit={handleSubmit}>
        <label htmlFor="staff-name">Full name</label>
        <input id="staff-name" name="name" required />

        <label htmlFor="staff-email">Email</label>
        <input id="staff-email" name="email" type="email" required />

        <label htmlFor="staff-phone">Phone</label>
        <input id="staff-phone" name="phone" type="tel" required />

        <label htmlFor="staff-password">Initial password</label>
        <input
          id="staff-password"
          name="password"
          type="password"
          autoComplete="new-password"
          minLength={8}
          required
        />

        <label htmlFor="staff-role">Role</label>
        <select id="staff-role" name="role" defaultValue="receptionist">
          <option value="receptionist">Receptionist</option>
          {/* <option value="admin">Admin</option> */}
        </select>

        <button type="submit" disabled={busy}>
          {busy ? "Creating..." : "Create staff account"}
        </button>
      </form>

      {message && <p role="status">{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  );
}

export default StaffAccountForm;