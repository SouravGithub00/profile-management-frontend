import axios from "axios";

export const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_API_URL,
  withCredentials: true,
});


// ✅ Add interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    const apiKey = import.meta.env.VITE_BACKEND_KEY;
    if (apiKey) {
      config.headers["x-api-key"] = apiKey;
    }
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);