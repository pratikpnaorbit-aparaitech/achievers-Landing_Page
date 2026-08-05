import axios from "axios";

export const API_URL = String(
  import.meta.env.VITE_API_URL || "http://localhost:5001/api",
).replace(/\/+$/, "");

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("achievers_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("achievers_token");
      localStorage.removeItem("achievers_user");
      window.dispatchEvent(new Event("achievers:session-expired"));
    }
    return Promise.reject(error);
  },
);

export const messageFromError = (
  error,
  fallback = "Something went wrong. Please try again.",
) =>
  error.response?.data?.message ||
  (error.code === "ECONNABORTED"
    ? "The request took too long. Please try again."
    : error.request
      ? "Unable to connect to the academy server."
      : fallback);
