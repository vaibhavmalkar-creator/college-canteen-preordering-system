import axios from "axios";

// Base API client pointing to our Express backend (uses VITE_API_URL when deployed).
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Automatically attach the saved JWT token to every protected API request.
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("canteen_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
