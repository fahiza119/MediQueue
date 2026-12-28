import api from "./api";

// Send patient registration details to the backend
export async function registerPatient(patientData) {
  const response = await api.post("/auth/register", patientData);

  // Return the response body, including its success message and user details
  return response.data;
}

// Send login details and return the token and user data
export async function loginUser(credentials) {
  const response = await api.post("/auth/login", credentials);
  return response.data;
}