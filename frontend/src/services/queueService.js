import api from "./api";

// Call the next patient
export async function callPatient(tokenId) {
  const response = await api.patch(`/queue/${tokenId}/call`);
  return response.data;
}

// Complete the consultation
export async function completeConsultation(tokenId) {
  const response = await api.patch(`/queue/${tokenId}/complete`);
  return response.data;
}

// Skip a consulting patient
export async function skipPatient(tokenId) {
  const response = await api.patch(`/queue/${tokenId}/skip`);
  return response.data;
}

// Return a skipped patient to the queue
export async function requeuePatient(tokenId) {
  const response = await api.patch(`/queue/${tokenId}/requeue`);
  return response.data;
}

// Update a waiting token's priority
export async function updateTokenPriority(tokenId, data) {
  const response = await api.patch(`/queue/${tokenId}/priority`, data);
  return response.data;
}

// Mark a called patient as missed
export async function markPatientMissed(tokenId) {
  const response = await api.patch(`/queue/${tokenId}/missed`);
  return response.data;
}