function WalkInConfirmation({ result }) {
  // Show nothing until a successful walk-in registration provides a result.
  if (!result) {
    return null;
  }

  const { patient, token, trackingCode } = result;

  return (
    <section className="walkin-confirmation" role="status" aria-live="polite">
      <p className="section-label">Walk-in registered</p>
      <h2>Token created successfully</h2>

      <p>
        Patient: <strong>{patient.name}</strong>
      </p>
      <p>
        Token number: <strong>{token.tokenNumber}</strong>
      </p>
      <p>
        Status: <strong>{token.status}</strong>
      </p>

      <div className="tracking-code-box">
        <span>Give this tracking code to the patient</span>
        <strong>{trackingCode}</strong>
      </div>
    </section>
  );
}

export default WalkInConfirmation;