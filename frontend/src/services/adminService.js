import api from "./api";

// Get hospital statistics
export async function getAnalytics() {
  const response = await api.get("/admin/analytics");
  return response.data;
}

// Get patient and staff accounts
export async function getUsers() {
  const response = await api.get("/admin/users");
  return response.data.users;
}

// Create a staff account
export async function createStaff(data) {
  const response = await api.post("/admin/staff", data);
  return response.data;
}
// Update a user's contact details
export async function updateUser(id, data) {
  const response = await api.patch(`/admin/users/${id}`, data);
  return response.data;
}