import axios from "axios";

const API = axios.create({
  baseURL: baseURL: "https://socialhub-backend-y5nv.onrender.com/api"
});

// Automatically attach login token to requests
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default API;