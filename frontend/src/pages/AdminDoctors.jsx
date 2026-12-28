import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  getAllDoctors,
  createDoctor,
  updateDoctor,
  updateAvailability,
  updateDoctorStatus,
} from "../services/doctorService";
import LogoutButton from "../components/LogoutButton";

function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [editing, setEditing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Refresh the doctor list
  const loadDoctors = useCallback(async () => {
    try {
      setDoctors(await getAllDoctors());
    } catch (err) {
      setError(err.response?.data?.message || "Could not load doctors.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDoctors();
  }, [loadDoctors]);

  // Create a doctor or save profile changes
  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));

    setBusy(true);
    setError("");
    setMessage("");

    try {
      if (editing) {
        await updateDoctor(editing._id, data);
        setMessage("Doctor profile updated.");
        setEditing(null);
      } else {
        await createDoctor(data);
        setMessage("Doctor created successfully.");
        form.reset();
      }

      await loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save doctor.");
    } finally {
      setBusy(false);
    }
  }

  // Change availability or activate/deactivate a profile
  async function handleChange(doctor, action) {
    setBusy(true);
    setError("");
    setMessage("");

    try {
      const result =
        action === "status"
          ? await updateDoctorStatus(doctor._id, !doctor.isActive)
          : await updateAvailability(doctor._id, {
              isAvailable: !doctor.isAvailable,
              isOnBreak: false,
            });

      setMessage(
        result.message || "Doctor settings updated successfully."
      );

      await loadDoctors();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update doctor.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="admin-dashboard">
      <header className="dashboard-topbar">
        <Link to="/" aria-label="MediQueue home">
          <img src="/mediqueue-logo.svg" alt="MediQueue" />
        </Link>
        <span>Admin portal</span>
        {/* End the current login session */}
        <LogoutButton />
      </header>

      <section className="staff-welcome">
        <p className="section-label">Administration</p>
        <h1>Doctor management</h1>
        <p>Create and manage doctor profiles.</p>

        <Link className="admin-back-link" to="/admin/dashboard">
          ← Back to overview
        </Link>
      </section>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <div className="admin-doctors-layout">
        <section className="admin-management-card">
          <h2>{editing ? "Edit doctor profile" : "Add a doctor"}</h2>

          <form
            key={editing?._id || "new"}
            onSubmit={handleSubmit}
          >
            {!editing && (
              <>
                <label htmlFor="name">Full name</label>
                <input id="name" name="name" required />

                <label htmlFor="email">Email</label>
                <input id="email" name="email" type="email" required />

                <label htmlFor="phone">Phone</label>
                <input id="phone" name="phone" type="tel" required />

                <label htmlFor="password">Initial password</label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="new-password"
                  required
                />
              </>
            )}

            <label htmlFor="specialization">Specialization</label>
            <input
              id="specialization"
              name="specialization"
              defaultValue={editing?.specialization || ""}
              required
            />

            <label htmlFor="average-time">Average consultation time</label>
            <input
              id="average-time"
              name="averageConsultationTime"
              type="number"
              min="1"
              defaultValue={editing?.averageConsultationTime || ""}
              required
            />

            <button type="submit" disabled={busy}>
              {busy ? "Saving..." : editing ? "Save changes" : "Create doctor"}
            </button>

            {editing && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setEditing(null)}
              >
                Cancel edit
              </button>
            )}
          </form>
        </section>

        <section className="admin-management-card">
          <h2>Doctor profiles</h2>

          {loading && <p>Loading doctors...</p>}

          {!loading && doctors.length === 0 && (
            <p>No doctor profiles found.</p>
          )}

          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Doctor</th>
                  <th>Specialization</th>
                  <th>Average time</th>
                  <th>Availability</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {doctors.map((doctor) => (
                  <tr key={doctor._id}>
                    <td>{doctor.userId?.name || "Doctor"}</td>
                    <td>{doctor.specialization}</td>
                    <td>{doctor.averageConsultationTime} min</td>
                    <td>
                      {doctor.isOnBreak
                        ? "On break"
                        : doctor.isAvailable
                          ? "Available"
                          : "Unavailable"}
                    </td>
                    <td>{doctor.isActive ? "Active" : "Inactive"}</td>
                    <td>
                      <div className="admin-doctor-actions">
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => setEditing(doctor)}
                        >
                          Edit profile
                        </button>

                        <button
                          type="button"
                          disabled={busy || !doctor.isActive}
                          onClick={() => handleChange(doctor, "availability")}
                        >
                          {doctor.isAvailable
                            ? "Set unavailable"
                            : "Set available"}
                        </button>

                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => handleChange(doctor, "status")}
                        >
                          {doctor.isActive ? "Deactivate" : "Activate"}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}

export default AdminDoctors;