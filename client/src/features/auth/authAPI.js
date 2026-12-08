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
  createCustomerProfile: (data) => axiosInstance.post("/users/customer-profile", data),
  getAddresses: () => axiosInstance.get("/addresses"),
  addAddress: (data) => axiosInstance.post("/addresses", data),
  updateAddress: (addressId, data) => axiosInstance.patch(`/addresses/${addressId}`, data),
  deleteAddress: (addressId) => axiosInstance.delete(`/addresses/${addressId}`),
  makeAddressDefault: (addressId) => axiosInstance.post(`/addresses/set-default/${addressId}`),
};

export default authAPI;
