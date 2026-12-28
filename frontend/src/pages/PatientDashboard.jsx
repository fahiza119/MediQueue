import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyTokens, cancelToken } from "../services/tokenService";
import LogoutButton from "../components/LogoutButton";
import QueueNotice from "../components/QueueNotice";

function PatientDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Load bookings without hiding the page during polling
  const loadBookings = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);

    setError("");

    try {
      const data = await getMyTokens();
      setBookings(data.tokens);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Could not refresh your bookings."
      );
    } finally {
      if (!silent) setLoading(false);
    }
  }, []);

  // Refresh automatically every 30 seconds
  useEffect(() => {
    loadBookings();

    const interval = setInterval(() => {
      loadBookings(true);
    }, 30000);

    return () => clearInterval(interval);
  }, [loadBookings]);

  // const currentToken = bookings.find(
  //   (booking) =>
  //     booking.status === "waiting" ||
  //     booking.status === "consulting"
  // );

  // Get today's date in YYYY-MM-DD format
const today = new Date().toISOString().slice(0, 10);

// Get all active tokens booked for today
const currentTokens = bookings.filter((booking) => {
  const appointmentDay = new Date(booking.appointmentDate)
    .toISOString()
    .slice(0, 10);

  return (
    appointmentDay === today &&
    (booking.status === "waiting" ||
      booking.status === "consulting")
  );
});

  // Cancel a waiting token
  async function handleCancel(tokenId) {
    if (!window.confirm("Cancel this token?")) return;

    setCancelling(true);
    setError("");
    setMessage("");

    try {
      await cancelToken(tokenId);
      setMessage("Token cancelled successfully.");
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not cancel token."
      );
    } finally {
      setCancelling(false);
    }
  }

  function formatDate(date) {
    return new Date(date).toLocaleDateString("en-IN", {
      timeZone: "UTC",
    });
  }

  return (
    <main className="dashboard-page">
      <header className="dashboard-topbar">
        <Link to="/" aria-label="MediQueue home">
          <img src="/mediqueue-logo.svg" alt="MediQueue" />
        </Link>
        <span>Patient portal</span>
        <LogoutButton />
      </header>

      <section className="dashboard-welcome">
        <p className="section-label">Patient dashboard</p>
        <h1>Your visits in one place</h1>
        <p>View your queue token and track your visits.</p>

        <Link className="dashboard-primary-link" to="/book-appointment">
          Book a token
        </Link>
      </section>

      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message}</p>}

      <section className="dashboard-section">
        <h2>Current token</h2>

        {loading ? (
  <p>Loading your bookings...</p>
) : currentTokens.length > 0 ? (
  currentTokens.map((currentToken) => (
    <article className="patient-token-card" key={currentToken._id}>
      <div className="patient-token-heading">
        <div>
          <p className="section-label">Active booking</p>
          <h3>
            {currentToken.doctorId?.userId?.name || "Doctor"}
          </h3>
          <p>{currentToken.doctorId?.specialization}</p>
        </div>

        <strong className="patient-token-number">
          {currentToken.tokenNumber}
        </strong>
      </div>

      <div className="patient-token-details">
        <p>
          <span>Status</span>
          <strong>{currentToken.status}</strong>
        </p>

        <p>
          <span>Appointment</span>
          <strong>{formatDate(currentToken.appointmentDate)}</strong>
        </p>

        {currentToken.status === "waiting" && (
          <>
            <p>
              <span>Currently serving</span>
              <strong>{currentToken.currentlyServing || "None"}</strong>
            </p>

            <p>
              <span>Patients ahead</span>
              <strong>{currentToken.patientsAhead ?? "—"}</strong>
            </p>

            <p>
              <span>Estimated wait</span>
              <strong>
                {currentToken.estimatedWaitingTime != null
                  ? `About ${currentToken.estimatedWaitingTime} minutes`
                  : "Not available"}
              </strong>
            </p>
          </>
        )}
      </div>

      <QueueNotice
        status={currentToken.status}
        patientsAhead={currentToken.patientsAhead}
      />

      {currentToken.status === "waiting" && (
        <button
          type="button"
          disabled={cancelling}
          onClick={() => handleCancel(currentToken._id)}
        >
          {cancelling ? "Cancelling..." : "Cancel token"}
        </button>
      )}
    </article>
  ))
) : (
  <article className="dashboard-empty-card">
    <p>You have no active token for today.</p>
  </article>
)}

        {/* {loading ? (
          <p>Loading your bookings...</p>
        ) : currentToken ? (
          <article className="patient-token-card">
            <div className="patient-token-heading">
              <div>
                <p className="section-label">Active booking</p>
                <h3>{currentToken.doctorId?.userId?.name || "Doctor"}</h3>
                <p>{currentToken.doctorId?.specialization}</p>
              </div>

              <strong className="patient-token-number">
                {currentToken.tokenNumber}
              </strong>
            </div>

            <div className="patient-token-details">
              <p>
                <span>Status</span>
                <strong>{currentToken.status}</strong>
              </p>

              <p>
                <span>Appointment</span>
                <strong>{formatDate(currentToken.appointmentDate)}</strong>
              </p>

              {currentToken.status === "waiting" && (
                <>
                  <p>
                    <span>Currently serving</span>
                    <strong>
                      {currentToken.currentlyServing || "None"}
                    </strong>
                  </p>

                  <p>
                    <span>Patients ahead</span>
                    <strong>{currentToken.patientsAhead ?? "—"}</strong>
                  </p>

                  <p>
                    <span>Estimated wait</span>
                    <strong>
                      {currentToken.estimatedWaitingTime != null
                        ? `About ${currentToken.estimatedWaitingTime} minutes`
                        : "Not available"}
                    </strong>
                  </p>
                </>
              )}
            </div>

            <QueueNotice
              status={currentToken.status}
              patientsAhead={currentToken.patientsAhead}
            />

            {currentToken.status === "waiting" && (
              <button
                type="button"
                disabled={cancelling}
                onClick={() => handleCancel(currentToken._id)}
              >
                {cancelling ? "Cancelling..." : "Cancel token"}
              </button>
            )}
          </article>
        ) : (
          <article className="dashboard-empty-card">
            <p>You have no active token.</p>
          </article>
        )} */}

        <button
          type="button"
          className="refresh-bookings-btn"
          onClick={() => loadBookings()}
          disabled={loading}
        >
          Refresh bookings
        </button>

        <p>Queue information updates every 30 seconds.</p>
      </section>

      <section className="dashboard-section">
        <h2>Recent bookings</h2>

        {bookings.length === 0 ? (
          <article className="dashboard-empty-card">
            <p>Your bookings will appear here.</p>
          </article>
        ) : (
          <div className="admin-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Token</th>
                  <th>Doctor</th>
                  <th>Date</th>
                  <th>Booking type</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {bookings.map((booking) => (
                  <tr key={booking._id}>
                    <td>{booking.tokenNumber}</td>
                    <td>{booking.doctorId?.userId?.name || "Doctor"}</td>
                    <td>{formatDate(booking.appointmentDate)}</td>
                    <td>{booking.bookingType}</td>
                    <td>{booking.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}

export default PatientDashboard;