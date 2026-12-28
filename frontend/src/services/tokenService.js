// Send an online token booking request to the backend
import api from "./api";

export async function createOnlineToken(bookingData) {
  const response = await api.post("/tokens", bookingData);
  return response.data;
}

// Get the logged-in patient's bookings
export async function getMyTokens() {
  const response = await api.get("/tokens/my");
  return response.data;
}

// Cancel a waiting token
export async function cancelToken(tokenId) {
  const response = await api.patch(`/tokens/${tokenId}/cancel`);
  return response.data;
}

// Register a walk-in patient and create their token
export async function createWalkInToken(patientData) {
  const response = await api.post("/tokens/walk-in", patientData);
  return response.data;
}

// Get a walk-in patient's queue status using their private code
export async function trackWalkInToken(trackingCode) {
  const response = await api.get(
    `/tokens/track/${encodeURIComponent(trackingCode)}`
  );

  return response.data;
}

// Get today's reception desk statistics
export async function getDailyReceptionSummary() {
  const response = await api.get("/tokens/reception-summary");
  return response.data;
}