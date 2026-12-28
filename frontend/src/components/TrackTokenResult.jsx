function TrackTokenResult({ result }) {
  // Show nothing until the tracking form receives a result.
  if (!result) {
    return null;
  }

  const {
    doctor,
    token,
    currentlyServing,
    patientsAhead,
    estimatedWaitingTime,
  } = result;

  return (
    <section className="track-result" role="status" aria-live="polite">
      <div className="track-result-heading">
        <div>
          <p className="section-label">Queue status</p>
          <h3>{doctor.name}</h3>
          <p>{doctor.specialization}</p>
        </div>

        <strong className="track-result-token">
          {token.tokenNumber}
        </strong>
      </div>

      <div className="track-result-details">
        <p>
          <span>Status</span>
          <strong>{token.status}</strong>
        </p>
        <p>
          <span>Appointment date</span>
          <strong>
            {new Date(token.appointmentDate).toLocaleDateString()}
          </strong>
        </p>
        <p>
          <span>Currently serving</span>
          <strong>{currentlyServing || "No token being served"}</strong>
        </p>
        <p>
          <span>Patients ahead</span>
          <strong>{patientsAhead}</strong>
        </p>
        <p>
          <span>Estimated wait</span>
          <strong>About {estimatedWaitingTime} minutes</strong>
        </p>
      </div>
    </section>
  );
}

export default TrackTokenResult;