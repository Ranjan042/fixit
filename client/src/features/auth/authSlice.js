import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import authAPI from "./authAPI";

const getApiErrorMessage = (payload, fallback) => {
  const validationMessages = payload?.errors
    ?.map((error) => error.message)
    .filter(Boolean);

  return validationMessages?.length
    ? validationMessages.join(". ")
    : payload?.message || fallback;
};

// ─── Async Thunks ────────────────────────────────────────────────────────────

export const registerUser = createAsyncThunk(
  "auth/register",
  async (userData, { rejectWithValue }) => {
    try {
      const res = await authAPI.register(userData);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Registration failed" });
    }
  }
);

export const loginUser = createAsyncThunk(
  "auth/login",
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await authAPI.login(credentials);
      const { accessToken } = res.data;
      try {
        const meRes = await authAPI.me({
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        return { ...res.data, user: meRes.data.user };
      } catch {
        return res.data;
      }
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Login failed" });
    }
  }
);

export const sendEmailOtp = createAsyncThunk(
  "auth/sendEmailOtp",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authAPI.sendEmailOtp();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to send verification OTP" });
    }
  }
);

export const verifyEmailOtp = createAsyncThunk(
  "auth/verifyEmailOtp",
  async (otp, { rejectWithValue }) => {
    try {
      const res = await authAPI.verifyEmailOtp(otp);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to verify email OTP" });
    }
  }
);

export const sendPhoneOtp = createAsyncThunk(
  "auth/sendPhoneOtp",
  async (phone, { rejectWithValue }) => {
    try {
      const res = await authAPI.sendPhoneOtp(phone);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to send phone verification OTP" });
    }
  }
);

export const verifyPhoneOtp = createAsyncThunk(
  "auth/verifyPhoneOtp",
  async (otp, { rejectWithValue }) => {
    try {
      const res = await authAPI.verifyPhoneOtp(otp);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to verify phone OTP" });
    }
  }
);

export const createCustomerProfile = createAsyncThunk(
  "auth/createCustomerProfile",
  async (profileData, { rejectWithValue }) => {
    try {
      const res = await authAPI.createCustomerProfile(profileData);
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to create customer profile" });
    }
  }
);

export const fetchMe = createAsyncThunk(
  "auth/me",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authAPI.me();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Failed to fetch user" });
    }
  }
);

export const refreshUserToken = createAsyncThunk(
  "auth/refresh",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authAPI.refresh();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Token refresh failed" });
    }
  }
);

export const logoutUser = createAsyncThunk(
  "auth/logout",
  async (_, { rejectWithValue }) => {
    try {
      const res = await authAPI.logout();
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || { message: "Logout failed" });
    }
  }
);

// ─── Slice ───────────────────────────────────────────────────────────────────

const initialState = {
  user: null,
  accessToken: localStorage.getItem("accessToken") || null,
  isAuthenticated: false,
  isLoading: false,
  isInitializing: true,   // true while /me is being checked on app start
  error: null,
  successMessage: null,
  selectedRole: null,     // "customer" | "provider"  (role selection screen)
};

const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    setCredentials(state, action) {
      const { user, accessToken } = action.payload;
      state.user = user;
      state.accessToken = accessToken;
      state.isAuthenticated = true;
      state.isInitializing = false;
      if (accessToken) localStorage.setItem("accessToken", accessToken);
    },
    clearCredentials(state) {
      state.user = null;
      state.accessToken = null;
      state.isAuthenticated = false;
      state.isInitializing = false;
      localStorage.removeItem("accessToken");
    },
    setSelectedRole(state, action) {
      state.selectedRole = action.payload;
    },
    clearError(state) {
      state.error = null;
    },
    clearSuccess(state) {
      state.successMessage = null;
    },
    setInitializing(state, action) {
      state.isInitializing = action.payload;
    },
  },
  extraReducers: (builder) => {
    // ── Register ─────────────────────────────────────────────────────────────
    builder
      .addCase(registerUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.successMessage = action.payload.message || "Registration successful!";
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = getApiErrorMessage(action.payload, "Registration failed");
      });

    // ── Login ─────────────────────────────────────────────────────────────────
    builder
      .addCase(loginUser.pending, (state) => {
        state.isLoading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoading = false;
        state.user = action.payload.user;
        state.accessToken = action.payload.accessToken;
        state.isAuthenticated = true;
        state.successMessage = action.payload.message;
        localStorage.setItem("accessToken", action.payload.accessToken);
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoading = false;
        state.error = getApiErrorMessage(action.payload, "Login failed");
      });

    // ── Fetch Me ──────────────────────────────────────────────────────────────
    builder
      .addCase(fetchMe.pending, (state) => {
        state.isInitializing = true;
      })
      .addCase(fetchMe.fulfilled, (state, action) => {
        state.user = action.payload.user;
        state.isAuthenticated = true;
        state.isInitializing = false;
      })
      .addCase(fetchMe.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.isInitializing = false;
        localStorage.removeItem("accessToken");
      });

    // ── Refresh Token ─────────────────────────────────────────────────────────
    builder
      .addCase(refreshUserToken.fulfilled, (state, action) => {
        state.accessToken = action.payload.accessToken;
        localStorage.setItem("accessToken", action.payload.accessToken);
      })
      .addCase(refreshUserToken.rejected, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        localStorage.removeItem("accessToken");
      });

    // ── Logout ────────────────────────────────────────────────────────────────
    builder
      .addCase(logoutUser.fulfilled, (state) => {
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        state.isLoading = false;
        localStorage.removeItem("accessToken");
      })
      .addCase(logoutUser.rejected, (state) => {
        // force clear even if request failed
        state.user = null;
        state.accessToken = null;
        state.isAuthenticated = false;
        localStorage.removeItem("accessToken");
      });

    // ── Verify Email OTP ──────────────────────────────────────────────────────
    builder.addCase(verifyEmailOtp.fulfilled, (state) => {
      if (state.user) {
        state.user.isEmailVerified = true;
      }
    });

    // ── Verify Phone OTP ──────────────────────────────────────────────────────
    builder.addCase(verifyPhoneOtp.fulfilled, (state, action) => {
      if (state.user) {
        state.user.isPhoneVerified = true;
        if (action.payload?.phone) {
          state.user.phone = action.payload.phone;
        }
      }
    });

    // ── Create Customer Profile ───────────────────────────────────────────────
    builder.addCase(createCustomerProfile.fulfilled, (state) => {
      if (state.user) {
        state.user.isProfileCompleted = true;
      }
    });
  },
});

export const {
  setCredentials,
  clearCredentials,
  setSelectedRole,
  clearError,
  clearSuccess,
  setInitializing,
} = authSlice.actions;

// ─── Selectors ────────────────────────────────────────────────────────────────
export const selectUser = (state) => state.auth.user;
export const selectIsAuthenticated = (state) => state.auth.isAuthenticated;
export const selectIsLoading = (state) => state.auth.isLoading;
export const selectAuthError = (state) => state.auth.error;
export const selectSuccessMessage = (state) => state.auth.successMessage;
export const selectAccessToken = (state) => state.auth.accessToken;
export const selectIsInitializing = (state) => state.auth.isInitializing;
export const selectSelectedRole = (state) => state.auth.selectedRole;

export default authSlice.reducer;
