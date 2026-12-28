import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import QueueBoard from "../components/QueueBoard";
import {
  getMyDoctorProfile,
  getDoctorQueue,
  updateAvailability,
  getDoctorQueueDetails,
} from "../services/doctorService";
import QueueActions from "../components/QueueActions";

import {
  callPatient,
  completeConsultation,
  skipPatient,
  requeuePatient,
  updateTokenPriority,
  markPatientMissed,
} from "../services/queueService";
import LogoutButton from "../components/LogoutButton";

function DoctorDashboard() {
  const [doctor, setDoctor] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  // Prevent repeated clicks while a queue action is processing
  const [actionBusy, setActionBusy] = useState(false);
  const [dailyCount, setDailyCount] = useState(0);

  // Load the doctor's profile and queue
 useEffect(() => {
  let isMounted = true;

  async function loadDashboard(silent = false) {
    try {
      const profile = await getMyDoctorProfile();

      const details = await getDoctorQueueDetails(profile._id);

      if (!isMounted) return;

      setDoctor(profile);
      setQueue(details.queue);
      setDailyCount(details.dailyConsultationCount);
      setError("");
    } catch (err) {
      if (isMounted) {
        setError(
          err.response?.data?.message ||
            "Could not load dashboard."
        );
      }
    } finally {
      if (isMounted && !silent) {
        setLoading(false);
      }
    }
  }

  loadDashboard();

  const interval = setInterval(() => {
    loadDashboard(true);
  }, 30000);

  return () => {
    isMounted = false;
    clearInterval(interval);
  };
}, []);

  // Convert the saved flags into a dropdown value
  const availability = doctor?.isOnBreak
    ? "break"
    : doctor?.isAvailable
      ? "available"
      : "unavailable";

  // Save the selected availability to the backend
  async function handleAvailabilityChange(event) {
    const value = event.target.value;

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const updated = await updateAvailability(doctor._id, {
        isAvailable: value === "available",
        isOnBreak: value === "break",
      });

      setDoctor((previous) => ({ ...previous, ...updated }));
      setMessage("Availability updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not update availability."
      );
    } finally {
      setSaving(false);
    }
  }
  // Perform a queue action and refresh the queue
async function handleQueueAction(action, tokenId, data) {
  const actions = {
    call: callPatient,
    complete: completeConsultation,
    skip: skipPatient,
    missed: markPatientMissed,
    requeue: requeuePatient,
    priority: updateTokenPriority
  };

  if (!actions[action] || !tokenId) return false;

  setActionBusy(true);
  setError("");
  setMessage("");

  try {
    const result = await actions[action](tokenId, data);
    setMessage(result.message);

    const details = await getDoctorQueueDetails(doctor._id);

    setQueue(details.queue);
    setDailyCount(details.dailyConsultationCount);

    return true;
  } catch (err) {
    setError(
      err.response?.data?.message ||
        "Could not update the queue. Please refresh and try again."
    );

    return false;
  } finally {
    setActionBusy(false);
  }
}

  return (
    <main className="staff-dashboard">
      <header className="dashboard-topbar">
        <Link to="/" aria-label="MediQueue home">
          <img src="/mediqueue-logo.svg" alt="MediQueue" />
        </Link>
        <span>Doctor portal</span>
        {/* End the current login session */}
        <LogoutButton />
      </header>

      <section className="staff-welcome">
        <p className="section-label">Doctor dashboard</p>
        <h1>Your consultation queue</h1>
        <p>
          {doctor?.userId?.name || "Doctor"} · {doctor?.specialization}
        </p>
      </section>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      {loading ? (
        <p>Loading your dashboard...</p>
      ) : doctor && (
        <>
          <section className="doctor-availability-panel">
            <div>
              <p className="section-label">Your availability</p>
              <h2>
                {availability === "available"
                  ? "Available for patients"
                  : availability === "break"
                    ? "On a break"
                    : "Currently unavailable"}
              </h2>
              <p className="availability-help">
                Patients can book when you are available.
              </p>
            </div>

            <label className="availability-select-label">
              Change status
              <select
                value={availability}
                onChange={handleAvailabilityChange}
                disabled={saving || !doctor.isActive}
              >
                <option value="available">Available</option>
                <option value="break">On break</option>
                <option value="unavailable">Unavailable</option>
              </select>
            </label>
          </section>

          {!doctor.isActive && <p>Your profile is inactive.</p>}

          <section className="admin-metrics">
          <article className="admin-metric-card">
            <p>Consultations completed today</p>
            <strong>{dailyCount}</strong>
          </article>
        </section>

          <QueueBoard queue={queue} />

          <QueueActions
            queue={queue}
            onAction={handleQueueAction}
            busy={actionBusy}
          />
        </>
      )}
    </main>
  );
}

export default DoctorDashboard;