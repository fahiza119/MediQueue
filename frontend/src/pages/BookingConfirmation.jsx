// frontend/src/pages/BookingConfirmation.jsx

import { Link, useLocation } from "react-router-dom";

function BookingConfirmation() {
  // Read the booking and doctor passed from the booking page
  const { state } = useLocation();
  const booking = state?.booking;
  const doctor = state?.doctor;

  // A user may open this page directly or refresh it, losing the passed data
  if (!booking) {
    return (
      <main className="confirmation-page">
        <section className="confirmation-card">
          <h1>No booking details found</h1>
          <p>Please book a token first.</p>
          <Link to="/book-appointment">Book an appointment</Link>
        </section>
      </main>
    );
  }

  const appointmentDate = booking.appointmentDate
    ? new Date(booking.appointmentDate).toLocaleDateString()
    : "Not available";

  return (
    <main className="confirmation-page">
      <header className="dashboard-topbar">
        <Link to="/" aria-label="MediQueue home">
          <img src="/mediqueue-logo.svg" alt="MediQueue" />
        </Link>
        <span>Booking confirmation</span>
      </header>

      <section className="confirmation-card">
        <div className="booking-success-message" role="status" aria-live="polite">
          <span className="success-icon" aria-hidden="true">✓</span>
          <div>
            <strong>Appointment booked successfully!</strong>
            <p>Your queue token has been created.</p>
          </div>
        </div>

        <h1>Your token is ready</h1>
        <p className="confirmation-intro">
          Keep this token number to follow your place in the queue.
        </p>

        <div className="confirmation-token-number">
          {booking.tokenNumber}
        </div>

        <div className="confirmation-details">
          <p>
            <span>Doctor</span>
            <strong>{doctor?.userId?.name || "Doctor details unavailable"}</strong>
          </p>
          <p>
            <span>Specialization</span>
            <strong>{doctor?.specialization || "Not available"}</strong>
          </p>
          <p>
            <span>Appointment</span>
            <strong>{appointmentDate}</strong>
          </p>
          <p>
            <span>Status</span>
            <strong>{booking.status || "Waiting"}</strong>
          </p>
          <p>
            <span>Estimated wait</span>
            <strong>
              {booking.estimatedWaitingTime != null
                ? `About ${booking.estimatedWaitingTime} minutes`
                : "Not available yet"}
            </strong>
          </p>
        </div>

        <div className="confirmation-actions">
          <Link to="/patient/dashboard">Go to patient dashboard</Link>
          <Link to="/">Return to home</Link>
        </div>
      </section>
    </main>
  );
}

export default BookingConfirmation;