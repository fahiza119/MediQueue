import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../services/api";
import {
  createWalkInToken,
  getDailyReceptionSummary,
} from "../services/tokenService";
import { getDoctorQueue } from "../services/doctorService";
import {
  callPatient,
  completeConsultation,
  skipPatient,
  requeuePatient,
  updateTokenPriority,
  markPatientMissed,
} from "../services/queueService";
import QueueBoard from "../components/QueueBoard";
import QueueActions from "../components/QueueActions";
import LogoutButton from "../components/LogoutButton";

function ReceptionistDashboard() {
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [queue, setQueue] = useState([]);
  const [registration, setRegistration] = useState(null);
  const [summary, setSummary] = useState(null);

  const [loading, setLoading] = useState(true);
  const [queueLoading, setQueueLoading] = useState(false);
  const [busy, setBusy] = useState(false);

  const [error, setError] = useState("");
  const [summaryError, setSummaryError] = useState("");
  const [message, setMessage] = useState("");

  // Load doctors
  useEffect(() => {
    async function loadDoctors() {
      try {
        const response = await api.get("/doctors/staff");
        setDoctors(response.data.doctors);
      } catch (err) {
        setError(
          err.response?.data?.message || "Could not load doctors."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDoctors();
  }, []);

  // Load today's queue for the selected doctor
  const loadQueue = useCallback(async (id) => {
    if (!id) return;

    setQueueLoading(true);

    try {
      const tokens = await getDoctorQueue(id);
      setQueue(tokens);
    } catch (err) {
      setQueue([]);
      setError(
        err.response?.data?.message || "Could not load the queue."
      );
    } finally {
      setQueueLoading(false);
    }
  }, []);

  useEffect(() => {
    setQueue([]);

    if (doctorId) {
      loadQueue(doctorId);
    }
  }, [doctorId, loadQueue]);

  // Load daily reception statistics
  const loadSummary = useCallback(async () => {
    try {
      const data = await getDailyReceptionSummary();
      setSummary(data);
      setSummaryError("");
    } catch (err) {
      setSummary(null);
      setSummaryError(
        err.response?.data?.message || "Could not load daily summary."
      );
    }
  }, []);

  // Refresh daily statistics every 30 seconds
  useEffect(() => {
    loadSummary();

    const interval = setInterval(loadSummary, 30000);

    return () => clearInterval(interval);
  }, [loadSummary]);

  // Register a walk-in patient
  async function handleSubmit(event) {
    event.preventDefault();

    const form = event.currentTarget;
    const patientData = Object.fromEntries(new FormData(form));

    setBusy(true);
    setError("");
    setMessage("");
    setRegistration(null);

    try {
      const result = await createWalkInToken(patientData);

      setRegistration(result);
      setMessage(result.message);
      form.reset();

      await loadSummary();

      if (doctorId === patientData.doctorId) {
        await loadQueue(doctorId);
      } else {
        setDoctorId(patientData.doctorId);
      }
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not register patient."
      );
    } finally {
      setBusy(false);
    }
  }

  // Perform a queue action
  async function handleQueueAction(action, tokenId, data) {
    const actions = {
      call: callPatient,
      complete: completeConsultation,
      skip: skipPatient,
      missed: markPatientMissed,
      requeue: requeuePatient,
      priority: updateTokenPriority,
    };

    if (!actions[action] || !tokenId) return false;

    setBusy(true);
    setError("");
    setMessage("");

    try {
      const result = await actions[action](tokenId, data);
      setMessage(result.message);

      await loadQueue(doctorId);
      await loadSummary();

      return true;
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not update the queue."
      );
      return false;
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="staff-dashboard">
      <header className="dashboard-topbar">
        <Link to="/" aria-label="MediQueue home">
          <img src="/mediqueue-logo.svg" alt="MediQueue" />
        </Link>
        <span>Reception desk</span>
        <LogoutButton />
      </header>

      <section className="staff-welcome">
        <p className="section-label">Receptionist dashboard</p>
        <h1>Manage today’s patient queue</h1>
        <p>Register walk-in visits and manage doctor queues.</p>
      </section>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}
      {summaryError && <p role="alert">{summaryError}</p>}

      {/* Daily reception statistics */}
      <section className="admin-metrics" aria-label="Daily reception summary">
        <article className="admin-metric-card">
          <p>Patients today</p>
          <strong>{summary?.dailyPatientCount ?? "—"}</strong>
        </article>

        <article className="admin-metric-card">
          <p>Online bookings</p>
          <strong>{summary?.onlineBookings ?? "—"}</strong>
        </article>

        <article className="admin-metric-card">
          <p>Walk-in bookings</p>
          <strong>{summary?.walkInBookings ?? "—"}</strong>
        </article>

        <article className="admin-metric-card">
          <p>Total bookings</p>
          <strong>{summary?.totalBookings ?? "—"}</strong>
        </article>
      </section>

      <div className="reception-layout">
        <section className="walkin-panel">
          <h2>Register a walk-in patient</h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="walkin-name">Patient name</label>
            <input id="walkin-name" name="name" required />

            <label htmlFor="walkin-phone">Phone number</label>
            <input
              id="walkin-phone"
              name="phone"
              type="tel"
              required
            />

            <label htmlFor="walkin-email">Email (optional)</label>
            <input id="walkin-email" name="email" type="email" />

            <label htmlFor="walkin-doctor">Doctor</label>
            <select
              id="walkin-doctor"
              name="doctorId"
              defaultValue=""
              required
              disabled={loading || busy}
            >
              <option value="" disabled>
                {loading ? "Loading doctors..." : "Select a doctor"}
              </option>

              {doctors
                .filter((doctor) => doctor.isAvailable && !doctor.isOnBreak)
                .map((doctor) => (
                  <option key={doctor._id} value={doctor._id}>
                    {doctor.userId?.name} — {doctor.specialization}
                  </option>
                ))}
            </select>

            <label htmlFor="walkin-date">Appointment date</label>
            <input
              id="walkin-date"
              name="appointmentDate"
              type="date"
              required
            />

            <button type="submit" disabled={loading || busy}>
              {busy ? "Please wait..." : "Register and create token"}
            </button>
          </form>

          {registration && (
            <div className="booking-success-message" role="status">
              <strong>Token: {registration.token.tokenNumber}</strong>
              <p>Patient: {registration.patient.name}</p>
              <p>Give this private tracking code to the patient.</p>
              <code style={{ overflowWrap: "anywhere" }}>
                {registration.trackingCode}
              </code>
            </div>
          )}
        </section>

        <div className="reception-queue-column">
          <section className="walkin-panel">
            <label htmlFor="queue-doctor">View doctor's queue</label>
            <select
              id="queue-doctor"
              value={doctorId}
              disabled={loading || busy || queueLoading}
              onChange={(event) => {
                setError("");
                setMessage("");
                setDoctorId(event.target.value);
              }}
            >
              <option value="">Select a doctor</option>

              {doctors.map((doctor) => (
                <option key={doctor._id} value={doctor._id}>
                  {doctor.userId?.name} — {doctor.specialization}
                </option>
              ))}
            </select>

            <button
              type="button"
              disabled={!doctorId || queueLoading || busy}
              onClick={() => {
                setError("");
                loadQueue(doctorId);
              }}
            >
              Refresh queue
            </button>
          </section>

          {queueLoading ? (
            <p>Loading queue...</p>
          ) : doctorId ? (
            <>
              <QueueBoard queue={queue} />

              <QueueActions
                queue={queue}
                onAction={handleQueueAction}
                busy={busy}
              />
            </>
          ) : (
            <p>Select a doctor to view today's queue.</p>
          )}
        </div>
      </div>
    </main>
  );
}

export default ReceptionistDashboard;