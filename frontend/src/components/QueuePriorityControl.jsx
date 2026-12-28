import { useState } from "react";

function QueuePriorityControl({ queue = [], onAction, busy }) {
  const [tokenId, setTokenId] = useState("");
  const [priority, setPriority] = useState("urgent");
  const [reason, setReason] = useState("");

  // Only waiting tokens can change priority
  const waitingTokens = queue.filter(
    (token) => token.status === "waiting"
  );

  async function handleSubmit(event) {
    event.preventDefault();

    const success = await onAction("priority", tokenId, {
      priority,
      reason: priority === "urgent" ? reason.trim() : "",
    });

    if (success) {
      setTokenId("");
      setReason("");
      setPriority("urgent");
    }
  }

  return (
    <section className="queue-actions-panel">
      <h2>Manage token priority</h2>
      <p>Select a waiting token to update its priority.</p>

      <form onSubmit={handleSubmit}>
        <label htmlFor="priority-token">Waiting token</label>
        <select
          id="priority-token"
          value={tokenId}
          onChange={(event) => setTokenId(event.target.value)}
          disabled={busy}
          required
        >
          <option value="">Select a token</option>

          {waitingTokens.map((token) => (
            <option key={token._id} value={token._id}>
              {token.tokenNumber} — {token.priority}
            </option>
          ))}
        </select>

        <label htmlFor="token-priority">New priority</label>
        <select
          id="token-priority"
          value={priority}
          onChange={(event) => setPriority(event.target.value)}
          disabled={busy}
        >
          <option value="urgent">Urgent</option>
          <option value="normal">Normal</option>
        </select>

        {priority === "urgent" && (
          <>
            <label htmlFor="priority-reason">Reason for urgency</label>
            <textarea
              id="priority-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              disabled={busy}
              required
            />
          </>
        )}

        <button
          type="submit"
          disabled={
            busy ||
            !waitingTokens.some((token) => token._id === tokenId) ||
            (priority === "urgent" && !reason.trim())
          }
        >
          {busy ? "Updating..." : "Update priority"}
        </button>
      </form>
    </section>
  );
}

export default QueuePriorityControl;