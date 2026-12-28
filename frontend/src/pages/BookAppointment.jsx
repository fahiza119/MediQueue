// frontend/src/pages/BookAppointment.jsx

import { useEffect, useState } from "react";
import api from "../services/api";
import { createOnlineToken } from "../services/tokenService";
import { useNavigate, useSearchParams } from "react-router-dom";

function BookAppointment() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  // Read the doctor selected on the landing page
  const [searchParams] = useSearchParams();
  const [selectedDoctorId, setSelectedDoctorId] = useState(
    searchParams.get("doctorId") || ""
  );

  const navigate = useNavigate();

  // Load available doctors when this page opens
  useEffect(() => {
    async function loadDoctors() {
      try {
        const response = await api.get("/doctors");
        setDoctors(response.data.doctors);
      } catch (requestError) {
        setError("Could not load doctors. Please try again later.");
      } finally {
        setLoading(false);
      }
    }

    loadDoctors();
  }, []);

  // Submit the selected doctor and appointment date to the backend
  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const doctorId = formData.get("doctorId");
    const appointmentDate = formData.get("appointmentDate");

    try {
      const result = await createOnlineToken({ doctorId, appointmentDate });
      const selectedDoctor = doctors.find((doctor) => doctor._id === doctorId);

      navigate("/booking-confirmation", {
        state: {
          booking: result.token,
          doctor: selectedDoctor,
        },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          "Could not book your token. Please try again.",
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="booking-heading">
        <p className="section-label">Online appointment</p>
        <h1 id="booking-heading">Book a queue token</h1>
        <p>Choose an available doctor and the date of your visit.</p>

        <form onSubmit={handleSubmit}>
          <label htmlFor="doctorId">Choose a doctor</label>
          <select
            id="doctorId"
            name="doctorId"
            value={selectedDoctorId}
            onChange={(event) => setSelectedDoctorId(event.target.value)}
            required
            disabled={loading || doctors.length === 0}
          >
            <option value="" disabled>
              {loading ? "Loading doctors..." : "Select a doctor"}
            </option>

            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                {doctor.userId.name} — {doctor.specialization}
              </option>
            ))}
          </select>

          <label htmlFor="appointmentDate">Appointment date</label>
          <input
            id="appointmentDate"
            name="appointmentDate"
            type="date"
            required
          />

          {error && <p role="alert">{error}</p>}

          <button type="submit" disabled={loading || submitting}>
            {submitting ? "Booking..." : "Book token"}
          </button>
        </form>

        <p className="booking-note">
          Your token number and queue status will be available after booking.
        </p>
      </section>
    </main>
  );
}

export default BookAppointment;