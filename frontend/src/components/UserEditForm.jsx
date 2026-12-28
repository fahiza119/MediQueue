import { useState } from "react";
import { updateUser } from "../services/adminService";

function UserEditForm({ user, onSaved, onCancel }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();

    const data = Object.fromEntries(new FormData(event.currentTarget));

    setBusy(true);
    setError("");

    try {
      const result = await updateUser(user._id, data);
      onSaved(result.user);
    } catch (err) {
      setError(err.response?.data?.message || "Could not update user.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-management-card">
      <h2>Edit user</h2>

      <form id="edit-user-form" onSubmit={handleSubmit}>
        <label htmlFor="edit-name">Name</label>
        <input id="edit-name" name="name" defaultValue={user.name} required />

        <label htmlFor="edit-email">Email</label>
        <input
          id="edit-email"
          name="email"
          type="email"
          defaultValue={user.email || ""}
        />

        <label htmlFor="edit-phone">Phone</label>
        <input
          id="edit-phone"
          name="phone"
          type="tel"
          defaultValue={user.phone}
          required
        />

        <button type="submit" disabled={busy}>
          {busy ? "Saving..." : "Save changes"}
        </button>

        <button type="button" disabled={busy} onClick={onCancel}>
          Cancel
        </button>
      </form>

      {error && <p role="alert">{error}</p>}
    </section>
  );
}

export default UserEditForm;