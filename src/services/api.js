import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8080/api",
  headers: { "Content-Type": "application/json" },
});

// Thêm token vào tất cả request (trừ login)
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token && !config.url.includes("/auth/login")) {
      const authHeader = token.startsWith("Bearer ") ? token : `Bearer ${token}`;
      config.headers.Authorization = authHeader;
      console.log("🚀 Request gửi đi với Token:", authHeader);
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export default api;