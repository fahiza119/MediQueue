import { useEffect, useState } from "react";
import api from "../services/api";
import { Link } from "react-router-dom";

function AvailableDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    async function loadDoctors() {
      try {
        // Calls GET http://localhost:5000/api/doctors
        const response = await api.get("/doctors");

        // Express responds with { doctors: [...] }
        setDoctors(response.data.doctors);
      } catch (error) {
        setErrorMessage(
          error.response?.data?.message || "Unable to load doctors.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    loadDoctors();
  }, []);
    // Check whether the visitor is a logged-in patient
let user = null;

try {
  user = JSON.parse(localStorage.getItem("user"));
} catch {
  user = null;
}

const isPatient =
  Boolean(localStorage.getItem("token")) && user?.role === "patient";

  return (
    <section id="doctors" className="doctors-section">
      <p className="section-label">Our doctors</p>
      <h2>Find the right doctor for your visit</h2>
      <p className="section-description">
        Browse doctors and check their availability before booking.
      </p>

      {isLoading && <p>Loading doctors...</p>}

      {!isLoading && errorMessage && (
        <p className="doctors-error" role="alert">
          {errorMessage}
        </p>
      )}

      {!isLoading && !errorMessage && doctors.length === 0 && (
        <p>No doctors are currently available.</p>
      )}

      {!isLoading && !errorMessage && doctors.length > 0 && (
        <div className="doctor-grid">
          {doctors.map((doctor) => {
            const doctorName = doctor.userId?.name || "Doctor";

            return (
              <article className="doctor-card" key={doctor._id}>
                <div className="doctor-avatar" aria-hidden="true">
                  {doctorName
                    .split(" ")
                    .map((part) => part[0])
                    .join("")}
                </div>

                <h3>{doctorName}</h3>
                <p>{doctor.specialization}</p>
                <p>
                  About {doctor.averageConsultationTime} minutes per
                  consultation
                </p>

                <span className="status available">Available</span>

                {/* Send patients to booking with this doctor selected */}
                {isPatient ? (
                  <Link
                    className="doctor-book-link"
                    to={`/book-appointment?doctorId=${doctor._id}`}
                  >
                    Book appointment
                  </Link>
                ) : (
                  <Link className="doctor-book-link" to="/login">
                    Login to book
                  </Link>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default AvailableDoctors;