
import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 15000,
});

// Simulated authentication untuk assessment lokal
api.interceptors.request.use(
  (config) => {
    const currentUser =
      localStorage.getItem("demoUser") ||
      "alice@example.local";

    config.headers["X-Demo-User"] = currentUser;

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;
