import axiosInstance from "../../services/axiosInstance";

const authAPI = {
  register: (data) => axiosInstance.post("/auth/register", data),
  login: (data) => axiosInstance.post("/auth/login", data),
  me: (config) => axiosInstance.get("/auth/me", config),
  refresh: () => axiosInstance.post("/auth/refresh"),
  logout: () => axiosInstance.post("/auth/logout"),
  sendEmailOtp: () => axiosInstance.post("/verification/email/send-otp"),
  verifyEmailOtp: (otp) => axiosInstance.post("/verification/email/verify-otp", { otp }),
  sendPhoneOtp: (phone) =>
    axiosInstance.post("/verification/phone/send-otp", phone ? { phone } : {}),
  verifyPhoneOtp: (otp) => axiosInstance.post("/verification/phone/verify-otp", { otp }),
  createCustomerProfile: (data) => axiosInstance.post("/profile/customer-profile", data),
};

export default authAPI;
