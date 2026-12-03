import axios from "axios";

// ===============================
// API Base URL
// ===============================

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";

// ===============================
// Axios Instance
// ===============================

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// ===============================
// Attach JWT Token
// ===============================

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("sync_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ===============================
// Response Interceptor
// ===============================

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response) {
      console.error(
        "API Error:",
        error.response.status,
        error.response.data
      );
    } else {
      console.error("Network Error:", error.message);
    }

    return Promise.reject(error);
  }
);

export default api;