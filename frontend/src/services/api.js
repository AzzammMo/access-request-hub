
import axios from "axios";

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://localhost:5219/api"
).replace(/\/+$/, "");

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
  headers: {
    Accept: "application/json",
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use(
  (config) => {
    const email = localStorage.getItem("demoUserEmail");

    if (email) {
      config.headers["X-Demo-User"] = email;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => {
    console.debug(
      `[API ${response.status}]`,
      response.config.url,
      response.data
    );

    return response;
  },
  (error) => {
    console.error("API Request Failed:", {
      url: error.config?.url,
      baseURL: error.config?.baseURL,
      status: error.response?.status,
      response: error.response?.data,
      message: error.message,
    });

    return Promise.reject(error);
  }
);

export const userApi = {
  getUsers: () => api.get("/users"),
  getCurrentUser: () => api.get("/me"),
};

export const requestApi = {
  create: (data) => api.post("/requests", data),
  getMyRequests: () => api.get("/requests/my"),
  getById: (id) => api.get(`/requests/${id}`),
  getAudit: (id) => api.get(`/requests/${id}/audit`),
};

export const approvalApi = {
  getInbox: () => api.get("/approvals/inbox"),
  approve: (id, data) =>
    api.post(`/requests/${id}/approve`, data),
  reject: (id, data) =>
    api.post(`/requests/${id}/reject`, data),
};

export default api;
