function calculateQueueEstimates(tokens, averageMinutes) {
  const now = Date.now();

  const consulting = tokens.filter(
    (token) => token.status === "consulting"
  );

  const waiting = tokens
    .filter((token) => token.status === "waiting")
    .sort((a, b) => {
      if (a.priority !== b.priority) {
        return a.priority === "urgent" ? -1 : 1;
      }

      return a.sequenceNumber - b.sequenceNumber;
    });

  // Estimate the remaining consultation time
  const remainingMinutes = consulting.reduce((total, token) => {
    const lastCall = [...(token.activityHistory || [])]
      .reverse()
      .find((entry) => entry.action === "called");

    const calledTime = lastCall?.changedAt
      ? new Date(lastCall.changedAt).getTime()
      : NaN;

    if (!Number.isFinite(calledTime)) {
      return total + averageMinutes;
    }

    const elapsed = Math.max(0, (now - calledTime) / 60000);
    return total + Math.max(0, averageMinutes - elapsed);
  }, 0);

  const byTokenId = new Map();

  waiting.forEach((token, index) => {
    byTokenId.set(String(token._id), {
      patientsAhead: index + consulting.length,
      estimatedWaitingTime: Math.ceil(
        index * averageMinutes + remainingMinutes
      ),
    });
  });

  return {
    byTokenId,
    currentlyServing: consulting[0]?.tokenNumber || null,
  };
}

module.exports = calculateQueueEstimates;