import api from "./api";

// Get the logged-in doctor's profile
export async function getMyDoctorProfile() {
  const response = await api.get("/doctors/me");
  return response.data.doctor;
}

// Get today's queue for this doctor
export async function getDoctorQueue(doctorId) {
  const response = await api.get(`/tokens/queue/${doctorId}`);
  return response.data.queue;
}

// Update availability
export async function updateAvailability(doctorId, availability) {
  const response = await api.patch(
    `/doctors/${doctorId}/availability`,
    availability
  );

  return response.data.doctor;
}

// Get every doctor, including inactive profiles
export async function getAllDoctors() {
  const response = await api.get("/doctors/all");
  return response.data.doctors;
}

// Create a doctor account and profile
export async function createDoctor(data) {
  const response = await api.post("/doctors", data);
  return response.data;
}

// Update specialization and consultation time
export async function updateDoctor(id, data) {
  const response = await api.put(`/doctors/${id}`, data);
  return response.data;
}

// Activate or deactivate a doctor
export async function updateDoctorStatus(id, isActive) {
  const response = await api.patch(`/doctors/${id}/status`, {
    isActive,
  });

  return response.data;
}
// Get the queue and daily consultation count
export async function getDoctorQueueDetails(doctorId) {
  const response = await api.get(`/tokens/queue/${doctorId}`);
  return response.data;
}