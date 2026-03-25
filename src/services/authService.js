// authService.js
import api from "./api";

export const loginApi = (data) => api.post("/auth/login", data);

export default api;