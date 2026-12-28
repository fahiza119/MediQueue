function QueueNotice({ status, patientsAhead }) {
  // Show an alert when the patient's turn is near
  if (
    status !== "waiting" ||
    patientsAhead == null ||
    patientsAhead > 2
  ) {
    return null;
  }

  return (
    <div className="booking-success-message" role="status">
      <strong>Your turn is approaching</strong>

      <p>
        {patientsAhead === 0
          ? "You are next in the queue."
          : `${patientsAhead} patient${patientsAhead === 1 ? " is" : "s are"} ahead of you.`}
      </p>
    </div>
  );
}

export default QueueNotice;