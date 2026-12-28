import axios from "axios";

// Shared backend connection
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Attach the saved login token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle an invalid or expired login token
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;

    if (status === 401 && message === "Invalid or expired token") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      window.location.replace("/login?session=expired");
    }

    return Promise.reject(error);
  }
);

export default api;