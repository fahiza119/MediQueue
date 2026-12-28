function QueueBoard({ queue = [] }) {
  return (
    <section className="queue-panel">
      <p className="section-label">Queue overview</p>
      <h2>Today’s queue</h2>

      {queue.length === 0 ? (
        <div className="queue-empty-state">
          <h3>No queue data to display yet</h3>
          <p>Tokens will appear here once queue data is connected.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Token</th>
                <th>Patient</th>
                <th>Booking type</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Wait (min)</th>
              </tr>
            </thead>
            <tbody>
              {queue.map((token) => (
                <tr key={token._id}>
                  <td>{token.tokenNumber}</td>
                  <td>{token.patientId?.name || "Patient"}</td>
                  <td>{token.bookingType}</td>
                  <td>{token.priority}</td>
                  <td>{token.status}</td>
                  <td>{token.estimatedWaitingTime}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default QueueBoard;