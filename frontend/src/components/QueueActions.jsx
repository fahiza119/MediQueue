import { useState } from "react";
import QueuePriorityControl from "./QueuePriorityControl";

function QueueActions({ queue = [], onAction, busy }) {
  const [selectedId, setSelectedId] = useState("");

  const nextPatient = queue.find(
    (token) => token.status === "waiting"
  );

  const consultingPatient = queue.find(
    (token) => token.status === "consulting"
  );

  const returnableTokens = queue.filter(
    (token) => ["skipped", "missed"].includes(token.status)
  );

  async function handleRequeue() {
    const success = await onAction("requeue", selectedId);
    if (success) setSelectedId("");
  }

  return (
    <>
      <section className="queue-actions-panel">
        <h2>Queue controls</h2>

        <div className="queue-action-buttons">
          <button
            type="button"
            disabled={busy || !nextPatient || !!consultingPatient}
            onClick={() => onAction("call", nextPatient._id)}
          >
            Call next patient
          </button>

          <button
            type="button"
            disabled={busy || !consultingPatient}
            onClick={() => onAction("complete", consultingPatient._id)}
          >
            Complete consultation
          </button>

          <button
            type="button"
            disabled={busy || !consultingPatient}
            onClick={() => onAction("skip", consultingPatient._id)}
          >
            Skip patient
          </button>

          <button
            type="button"
            disabled={busy || !consultingPatient}
            onClick={() => onAction("missed", consultingPatient._id)}
          >
            Mark missed
          </button>
        </div>

        <label htmlFor="requeue-token">
          Select a skipped or missed token
        </label>

        <select
          id="requeue-token"
          value={selectedId}
          onChange={(event) => setSelectedId(event.target.value)}
          disabled={busy || returnableTokens.length === 0}
        >
          <option value="">Choose a token</option>

          {returnableTokens.map((token) => (
            <option key={token._id} value={token._id}>
              {token.tokenNumber} — {token.status}
            </option>
          ))}
        </select>

        <button
          type="button"
          disabled={
            busy || !returnableTokens.some((token) => token._id === selectedId)
          }
          onClick={handleRequeue}
        >
          Requeue patient
        </button>
      </section>

      <QueuePriorityControl
        queue={queue}
        onAction={onAction}
        busy={busy}
      />
    </>
  );
}

export default QueueActions;