import { useEffect, useState } from "react";
import { trackWalkInToken } from "../services/tokenService";
import TrackTokenResult from "./TrackTokenResult";
import QueueNotice from "./QueueNotice";

function TrackToken() {
  const [trackingCode, setTrackingCode] = useState("");
  const [acceptedCode, setAcceptedCode] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Poll only after a tracking code has been accepted
  useEffect(() => {
    if (!acceptedCode) return;

    let active = true;

    const interval = setInterval(async () => {
      try {
        const data = await trackWalkInToken(acceptedCode);

        if (active) {
          setResult(data);
          setError("");
        }
      } catch {
        if (active) {
          setError("Could not refresh queue status.");
        }
      }
    }, 30000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [acceptedCode]);

  // Look up the patient's token
  async function handleSubmit(event) {
    event.preventDefault();

    const code = trackingCode.trim();

    setAcceptedCode("");
    setResult(null);
    setError("");

    if (!/^[a-f0-9]{64}$/i.test(code)) {
      setError("Enter the complete 64-character tracking code.");
      return;
    }

    setLoading(true);

    try {
      const data = await trackWalkInToken(code);
      setResult(data);
      setAcceptedCode(code);
    } catch (err) {
      setError(
        err.response?.data?.message || "Could not check queue status."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <section id="track-token" className="track-token-section">
      <p className="section-label">Already have a token?</p>
      <h2>Check your queue status</h2>

      <p className="section-description">
        Enter the tracking code provided by reception.
      </p>

      <form className="track-token-form" onSubmit={handleSubmit}>
        <label htmlFor="tracking-code">Tracking code</label>

        <div>
          <input
            id="tracking-code"
            type="text"
            value={trackingCode}
            disabled={loading}
            onChange={(event) => {
              setTrackingCode(event.target.value);
              setAcceptedCode("");
              setResult(null);
              setError("");
            }}
            required
          />

          <button type="submit" disabled={loading}>
            {loading ? "Checking..." : "Track token"}
          </button>
        </div>
      </form>

      {error && <p role="alert">{error}</p>}

      <TrackTokenResult result={result} />

      {result && (
        <>
          <QueueNotice
            status={result.token.status}
            patientsAhead={result.patientsAhead}
          />
          <p>Queue information updates every 30 seconds.</p>
        </>
      )}
    </section>
  );
}

export default TrackToken;