import axiosInstance from "../../services/axiosInstance";

const authAPI = {
  register: (data) => axiosInstance.post("/auth/register", data),
  login: (data) => axiosInstance.post("/auth/login", data),
  me: (config) => axiosInstance.get("/auth/me", config),
  refresh: () => axiosInstance.post("/auth/refresh"),
  logout: () => axiosInstance.post("/auth/logout"),
  sendEmailOtp: () => axiosInstance.post("/verification/email/send-otp"),
  verifyEmailOtp: (otp) => axiosInstance.post("/verification/email/verify-otp", { otp }),
  sendPasswordResetOtp: (email) =>
    axiosInstance.post("/verification/password-reset/send-otp", { email }),
  resetPassword: (data) =>
    axiosInstance.post("/verification/password-reset/confirm", data),
};

export default authAPI;
