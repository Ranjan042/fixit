import { useState, useEffect, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Crosshair,
  Edit2,
  Home,
  Image as ImageIcon,
  LogOut,
  Mail,
  MapPin,
  Phone,
  Plus,
  ShieldCheck,
  Star,
  Trash2,
} from "lucide-react";
import {
  Button,
  FixItLogo,
  FormError,
  InputField,
  OtpInput,
} from "../../components/ui";
import {
  logoutUser,
  selectUser,
  sendEmailOtp,
  verifyEmailOtp,
  sendPhoneOtp,
  verifyPhoneOtp,
  createCustomerProfile,
} from "../auth/authSlice";
import authAPI from "../auth/authAPI";

const splitPhone = (phone = "") => {
  const trimmed = String(phone || "").trim();
  const match = trimmed.match(/^(\+\d{1,3})\s*(\d{10})$/);
  if (match) return { countryCode: match[1], number: match[2] };

  const digits = trimmed.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) {
    return { countryCode: "+91", number: digits.slice(2) };
  }
  return { countryCode: "+91", number: digits.slice(-10) };
};

const useCountdown = (initial = 60) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count <= 0) return;
    const t = setTimeout(() => setCount((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [count]);
  return [count, () => setCount(initial)];
};

const EMPTY_ADDRESS_FORM = {
  label: "Home",
  houseNumber: "",
  street: "",
  landmark: "",
  city: "",
  state: "",
  pinCode: "",
  longitude: "",
  latitude: "",
  profilePicture: "",
};

const validateAddressForm = (form, { includeProfilePicture = false } = {}) => {
  const errs = {};
  if (!["Home", "Work", "Other"].includes(form.label)) errs.label = "Select Home, Work, or Other";
  if (!form.houseNumber.trim()) errs.houseNumber = "House number is required";
  if (!form.street.trim()) errs.street = "Street is required";
  if (!form.city.trim()) errs.city = "City is required";
  if (!form.state.trim()) errs.state = "State is required";
  if (!/^\d{6}$/.test(form.pinCode.trim())) errs.pinCode = "Pin code must be a 6-digit number";

  if (includeProfilePicture && form.profilePicture.trim()) {
    try {
      new URL(form.profilePicture.trim());
    } catch {
      errs.profilePicture = "Profile picture must be a valid URL";
    }
  }

  const hasLon = form.longitude.trim() !== "";
  const hasLat = form.latitude.trim() !== "";
  if (hasLon !== hasLat) {
    errs.location = "Provide both longitude and latitude";
  } else if (hasLon && hasLat) {
    const lon = Number(form.longitude);
    const lat = Number(form.latitude);
    if (!Number.isFinite(lon) || !Number.isFinite(lat) || lon < -180 || lon > 180 || lat < -90 || lat > 90) {
      errs.location = "Invalid longitude or latitude";
    }
  }
  return errs;
};

const buildAddressPayload = (form, { includeProfilePicture = false } = {}) => {
  const payload = {
    label: form.label,
    houseNumber: form.houseNumber.trim(),
    street: form.street.trim(),
    city: form.city.trim(),
    state: form.state.trim(),
    pinCode: form.pinCode.trim(),
  };

  if (form.landmark.trim()) payload.landmark = form.landmark.trim();
  if (includeProfilePicture && form.profilePicture.trim()) {
    payload.profilePicture = form.profilePicture.trim();
  }
  if (form.longitude.trim() !== "" && form.latitude.trim() !== "") {
    payload.location = {
      coordinates: [Number(form.longitude), Number(form.latitude)],
    };
  }
  return payload;
};

const AddressFormFields = ({
  form,
  setForm,
  errors,
  locating,
  onUseCurrentLocation,
  includeProfilePicture = false,
}) => (
  <>
    {/* Address Label */}
    <div className="flex flex-col gap-1.5">
      <label className="form-label">Address Label</label>
      <div className="flex gap-2">
        {["Home", "Work", "Other"].map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => setForm((f) => ({ ...f, label: option }))}
            className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
              form.label === option
                ? "bg-brand-orange text-white border-brand-orange"
                : "bg-white text-text-muted border-border hover:border-brand-orange"
            }`}
          >
            {option}
          </button>
        ))}
      </div>
      {errors.label && <p className="text-xs text-error">⚠ {errors.label}</p>}
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <InputField
        label="House / Flat Number"
        id="addr-house-number"
        placeholder="e.g. House No. 123"
        value={form.houseNumber}
        onChange={(e) => setForm((f) => ({ ...f, houseNumber: e.target.value }))}
        icon={Home}
        error={errors.houseNumber}
      />
      <InputField
        label="Street"
        id="addr-street"
        placeholder="e.g. Main Road"
        value={form.street}
        onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
        icon={MapPin}
        error={errors.street}
      />
    </div>

    <InputField
      label="Landmark (Optional)"
      id="addr-landmark"
      placeholder="e.g. Near Bus Stand"
      value={form.landmark}
      onChange={(e) => setForm((f) => ({ ...f, landmark: e.target.value }))}
      error={errors.landmark}
    />

    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
      <InputField
        label="City"
        id="addr-city"
        placeholder="e.g. Daltonganj"
        value={form.city}
        onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
        error={errors.city}
      />
      <InputField
        label="State"
        id="addr-state"
        placeholder="e.g. Jharkhand"
        value={form.state}
        onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
        error={errors.state}
      />
      <InputField
        label="Pin Code"
        id="addr-pincode"
        maxLength={6}
        placeholder="e.g. 822101"
        value={form.pinCode}
        onChange={(e) => setForm((f) => ({ ...f, pinCode: e.target.value.replace(/\D/g, "").slice(0, 6) }))}
        error={errors.pinCode}
      />
    </div>

    {/* Optional Location Coordinates */}
    <div className="p-4 rounded-xl border border-border bg-slate-50/60 flex flex-col gap-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <p className="text-sm font-medium text-text-primary">Location Coordinates (Optional)</p>
          <p className="text-xs text-text-muted">Auto-fill using GPS or enter longitude &amp; latitude.</p>
        </div>
        <button
          type="button"
          disabled={locating}
          onClick={onUseCurrentLocation}
          className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-brand-orange text-brand-orange hover:bg-brand-orange-light transition-colors disabled:opacity-50 self-start sm:self-center"
        >
          <Crosshair size={14} />
          {locating ? "Detecting..." : "Use Current Location"}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <InputField
          label="Longitude"
          id="addr-longitude"
          placeholder="e.g. 84.0667"
          value={form.longitude}
          onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))}
        />
        <InputField
          label="Latitude"
          id="addr-latitude"
          placeholder="e.g. 24.0333"
          value={form.latitude}
          onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))}
        />
      </div>
      {errors.location && <p className="text-xs text-error">⚠ {errors.location}</p>}
    </div>

    {includeProfilePicture && (
      <InputField
        label="Profile Picture URL (Optional)"
        id="addr-profile-picture"
        type="url"
        placeholder="https://example.com/profile.jpg"
        value={form.profilePicture}
        onChange={(e) => setForm((f) => ({ ...f, profilePicture: e.target.value }))}
        icon={ImageIcon}
        error={errors.profilePicture}
      />
    )}
  </>
);

const ProfilePage = () => {
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const isEmailVerified = Boolean(user?.isEmailVerified);
  const isPhoneVerified = Boolean(user?.isPhoneVerified);
  const isFullyVerified = isEmailVerified && isPhoneVerified;

  // Inline email OTP state
  const [showEmailOtp, setShowEmailOtp] = useState(false);
  const [otp, setOtp] = useState(Array(6).fill(""));
  const [otpError, setOtpError] = useState("");
  const [otpInfo, setOtpInfo] = useState("");
  const [sendingOtp, setSendingOtp] = useState(false);
  const [verifyingOtp, setVerifyingOtp] = useState(false);
  const [count, resetCount] = useCountdown(60);

  // Inline phone OTP state
  const parsedUserPhone = splitPhone(user?.phone);
  const [countryCode, setCountryCode] = useState(parsedUserPhone.countryCode);
  const [phoneInput, setPhoneInput] = useState(parsedUserPhone.number);
  const [showPhoneOtp, setShowPhoneOtp] = useState(false);
  const [phoneOtp, setPhoneOtp] = useState(Array(6).fill(""));
  const [phoneOtpError, setPhoneOtpError] = useState("");
  const [phoneOtpInfo, setPhoneOtpInfo] = useState("");
  const [sendingPhoneOtp, setSendingPhoneOtp] = useState(false);
  const [verifyingPhoneOtp, setVerifyingPhoneOtp] = useState(false);
  const [phoneCount, resetPhoneCount] = useCountdown(60);

  // Stage 2: Customer profile completion form state
  const [form, setForm] = useState(EMPTY_ADDRESS_FORM);
  const [profileErrors, setProfileErrors] = useState({});
  const [profileApiError, setProfileApiError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [locating, setLocating] = useState(false);

  // Stage 3: Addresses & profile view state
  const [addresses, setAddresses] = useState([]);
  const [loadingAddresses, setLoadingAddresses] = useState(false);
  const [addressSectionError, setAddressSectionError] = useState("");
  const [profileExists, setProfileExists] = useState(Boolean(user?.isProfileCompleted));
  const [checkedProfileStatus, setCheckedProfileStatus] = useState(false);

  // Add / Edit address form state in Stage 3
  const [addressMode, setAddressMode] = useState(null); // null | "add" | addressId
  const [addrForm, setAddrForm] = useState(EMPTY_ADDRESS_FORM);
  const [addrErrors, setAddrErrors] = useState({});
  const [addrApiError, setAddrApiError] = useState("");
  const [savingAddr, setSavingAddr] = useState(false);
  const [busyAddrId, setBusyAddrId] = useState(null);

  useEffect(() => {
    if (user) {
      const parsed = splitPhone(user.phone);
      setCountryCode(parsed.countryCode);
      setPhoneInput((prev) => prev || parsed.number);
      if (user.isProfileCompleted) {
        setProfileExists(true);
      }
    }
  }, [user]);

  const fetchAddresses = useCallback(async () => {
    setLoadingAddresses(true);
    setAddressSectionError("");
    try {
      const res = await authAPI.getAddresses();
      setAddresses(res.data?.data || []);
      setProfileExists(true);
    } catch (err) {
      if (err.response?.status === 404) {
        setProfileExists(false);
        setAddresses([]);
      } else {
        setAddressSectionError(err.response?.data?.message || "Failed to load addresses");
      }
    } finally {
      setLoadingAddresses(false);
      setCheckedProfileStatus(true);
    }
  }, []);

  useEffect(() => {
    if (isFullyVerified) {
      fetchAddresses();
    } else {
      setCheckedProfileStatus(true);
    }
  }, [isFullyVerified, fetchAddresses]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login", { replace: true });
  };

  // ── Email OTP Handlers ──────────────────────────────────────────────────────
  const handleSendEmailOtp = async () => {
    setOtpError("");
    setOtpInfo("");
    setSendingOtp(true);
    const result = await dispatch(sendEmailOtp());
    setSendingOtp(false);

    if (sendEmailOtp.fulfilled.match(result)) {
      setShowEmailOtp(true);
      setOtpInfo("A 6-digit verification code has been sent to your email.");
      resetCount();
    } else {
      setOtpError(result.payload?.message || "Failed to send verification OTP");
    }
  };

  const handleVerifyEmailOtp = async (e) => {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < 6) {
      setOtpError("Please enter the full 6-digit code");
      return;
    }

    setOtpError("");
    setOtpInfo("");
    setVerifyingOtp(true);
    const result = await dispatch(verifyEmailOtp(code));
    setVerifyingOtp(false);

    if (verifyEmailOtp.fulfilled.match(result)) {
      setShowEmailOtp(false);
      setOtp(Array(6).fill(""));
      setOtpInfo("Email verified successfully!");
    } else {
      const msg = result.payload?.message || "Invalid OTP";
      setOtpError(msg);
      if (msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("maximum")) {
        setOtp(Array(6).fill(""));
      }
    }
  };

  // ── Phone OTP Handlers ──────────────────────────────────────────────────────
  const handleSendPhoneOtp = async () => {
    const localDigits = (phoneInput || parsedUserPhone.number || "").replace(/\D/g, "");
    if (!/^\d{10}$/.test(localDigits)) {
      setPhoneOtpError("Please enter a valid 10-digit phone number");
      return;
    }

    const targetPhone = `${countryCode}${localDigits}`;
    setPhoneOtpError("");
    setPhoneOtpInfo("");
    setSendingPhoneOtp(true);
    const result = await dispatch(sendPhoneOtp(targetPhone));
    setSendingPhoneOtp(false);

    if (sendPhoneOtp.fulfilled.match(result)) {
      setShowPhoneOtp(true);
      setPhoneOtpInfo("A 6-digit verification code has been sent to your phone.");
      resetPhoneCount();
    } else {
      setPhoneOtpError(result.payload?.message || "Failed to send phone verification OTP");
    }
  };

  const handleVerifyPhoneOtp = async (e) => {
    e.preventDefault();
    const code = phoneOtp.join("");
    if (code.length < 6) {
      setPhoneOtpError("Please enter the full 6-digit code");
      return;
    }

    setPhoneOtpError("");
    setPhoneOtpInfo("");
    setVerifyingPhoneOtp(true);
    const result = await dispatch(verifyPhoneOtp(code));
    setVerifyingPhoneOtp(false);

    if (verifyPhoneOtp.fulfilled.match(result)) {
      setShowPhoneOtp(false);
      setPhoneOtp(Array(6).fill(""));
      setPhoneOtpInfo("Phone verified successfully!");
    } else {
      const msg = result.payload?.message || "Invalid OTP";
      setPhoneOtpError(msg);
      if (msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("maximum")) {
        setPhoneOtp(Array(6).fill(""));
      }
    }
  };

  // ── Geolocation Helper ──────────────────────────────────────────────────────
  const detectLocationFor = (setter, setApiErr, setFieldErr) => {
    if (!navigator.geolocation) {
      setApiErr("Geolocation is not supported by your browser.");
      return;
    }
    setApiErr("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setter((f) => ({
          ...f,
          longitude: Number(position.coords.longitude.toFixed(6)).toString(),
          latitude: Number(position.coords.latitude.toFixed(6)).toString(),
        }));
        setFieldErr((e) => ({ ...e, location: undefined }));
        setLocating(false);
      },
      (err) => {
        setApiErr(err.message || "Unable to fetch your current location.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  // ── Stage 2: Profile Completion Submit ──────────────────────────────────────
  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!isFullyVerified) return;

    const errs = validateAddressForm(form, { includeProfilePicture: true });
    if (Object.keys(errs).length) {
      setProfileErrors(errs);
      setProfileApiError("");
      setProfileSuccess("");
      return;
    }

    const payload = buildAddressPayload(form, { includeProfilePicture: true });
    setProfileErrors({});
    setProfileApiError("");
    setProfileSuccess("");
    setSavingProfile(true);

    const result = await dispatch(createCustomerProfile(payload));
    setSavingProfile(false);

    if (createCustomerProfile.fulfilled.match(result)) {
      setProfileSuccess(result.payload?.message || "Customer profile created successfully!");
      setProfileExists(true);
      await fetchAddresses();
    } else {
      const backendErrors = result.payload?.errors;
      if (Array.isArray(backendErrors) && backendErrors.length) {
        const mapped = {};
        backendErrors.forEach((err) => {
          if (err.field) mapped[err.field] = err.message;
        });
        setProfileErrors(mapped);
      }
      setProfileApiError(result.payload?.message || "Failed to create customer profile");
    }
  };

  // ── Stage 3: Address CRUD Handlers ──────────────────────────────────────────
  const openAddAddress = () => {
    setAddressMode("add");
    setAddrForm(EMPTY_ADDRESS_FORM);
    setAddrErrors({});
    setAddrApiError("");
  };

  const openEditAddress = (addr) => {
    const coords = addr.location?.coordinates;
    setAddressMode(addr._id);
    setAddrForm({
      label: addr.label || "Home",
      houseNumber: addr.houseNumber || "",
      street: addr.street || "",
      landmark: addr.landmark || "",
      city: addr.city || "",
      state: addr.state || "",
      pinCode: addr.pinCode || "",
      longitude: Array.isArray(coords) && coords.length === 2 ? String(coords[0]) : "",
      latitude: Array.isArray(coords) && coords.length === 2 ? String(coords[1]) : "",
      profilePicture: "",
    });
    setAddrErrors({});
    setAddrApiError("");
  };

  const handleAddressFormSubmit = async (e) => {
    e.preventDefault();
    const errs = validateAddressForm(addrForm);
    if (Object.keys(errs).length) {
      setAddrErrors(errs);
      setAddrApiError("");
      return;
    }

    const payload = buildAddressPayload(addrForm);
    setAddrErrors({});
    setAddrApiError("");
    setSavingAddr(true);

    try {
      if (addressMode === "add") {
        await authAPI.addAddress(payload);
      } else {
        await authAPI.updateAddress(addressMode, payload);
      }
      setAddressMode(null);
      await fetchAddresses();
    } catch (err) {
      setAddrApiError(err.response?.data?.message || "Failed to save address");
    } finally {
      setSavingAddr(false);
    }
  };

  const handleDeleteAddress = async (addressId) => {
    setBusyAddrId(addressId);
    setAddressSectionError("");
    try {
      await authAPI.deleteAddress(addressId);
      await fetchAddresses();
    } catch (err) {
      setAddressSectionError(err.response?.data?.message || "Failed to delete address");
    } finally {
      setBusyAddrId(null);
    }
  };

  const handleSetDefaultAddress = async (addressId) => {
    setBusyAddrId(addressId);
    setAddressSectionError("");
    try {
      await authAPI.makeAddressDefault(addressId);
      await fetchAddresses();
    } catch (err) {
      setAddressSectionError(err.response?.data?.message || "Failed to set default address");
    } finally {
      setBusyAddrId(null);
    }
  };

  const isProfileCompleted = Boolean(user?.isProfileCompleted || profileExists);

  return (
    <div className="min-h-screen bg-background">
      {/* Top Nav */}
      <nav className="bg-white border-b border-border px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          <FixItLogo size="sm" />
          <button
            type="button"
            onClick={() => navigate("/dashboard")}
            className="flex items-center gap-1.5 text-sm text-text-muted hover:text-brand-orange transition-colors font-medium"
          >
            <ArrowLeft size={16} /> Back to Dashboard
          </button>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-text-muted hover:text-brand-orange transition-colors font-medium"
        >
          <LogOut size={16} /> Logout
        </button>
      </nav>

      <main className="max-w-3xl mx-auto px-4 py-8 flex flex-col gap-6">
        {/* Profile Header */}
        <div className="auth-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-brand-orange-light rounded-full flex items-center justify-center text-2xl font-bold text-brand-orange shrink-0">
              {user?.name?.[0]?.toUpperCase() || "U"}
            </div>
            <div>
              <h1 className="font-heading font-bold text-2xl text-text-primary">{user?.name}</h1>
              <p className="text-text-muted text-sm">{user?.email}</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className="inline-flex items-center text-xs font-medium px-2.5 py-0.5 rounded-full bg-brand-orange-light text-brand-orange capitalize">
                  {user?.role || "customer"}
                </span>
                {isEmailVerified ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-50 text-success border border-green-200">
                    <CheckCircle2 size={12} /> Email Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    <Clock size={12} /> Email Pending
                  </span>
                )}
                {isPhoneVerified ? (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-green-50 text-success border border-green-200">
                    <CheckCircle2 size={12} /> Phone Verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    <Clock size={12} /> Phone Pending
                  </span>
                )}
                {isProfileCompleted && (
                  <span className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-0.5 rounded-full bg-brand-navy-light text-brand-navy">
                    <CheckCircle2 size={12} /> Profile Completed
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* STAGE 1: Show ONLY Verification UI until both email & phone are verified */}
        {!isFullyVerified && (
          <section className="auth-card">
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck size={20} className="text-brand-orange" />
              <h2 className="font-heading font-bold text-lg text-text-primary">
                Account Verification
              </h2>
            </div>
            <p className="text-text-muted text-sm mb-5">
              Verify both your email and phone number to continue to profile completion.
            </p>

            <div className="flex flex-col gap-4">
              {/* Email Verification Field */}
              <div className="p-4 rounded-xl border border-border bg-slate-50/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-brand-orange-light flex items-center justify-center text-brand-orange shrink-0">
                      <Mail size={18} />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-text-muted uppercase tracking-wide">
                        Email Address
                      </p>
                      <p className="text-sm font-semibold text-text-primary">{user?.email}</p>
                    </div>
                  </div>

                  {isEmailVerified ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-green-50 text-success border border-green-200 self-start sm:self-center">
                      <CheckCircle2 size={14} /> Verified
                    </span>
                  ) : (
                    <Button
                      type="button"
                      onClick={handleSendEmailOtp}
                      loading={sendingOtp}
                      className="sm:w-auto px-5 h-10 text-sm"
                    >
                      {showEmailOtp ? "Resend OTP" : "Verify Email"}
                    </Button>
                  )}
                </div>

                {otpInfo && !otpError && (
                  <p className="text-xs text-success mt-3 font-medium">✓ {otpInfo}</p>
                )}
                {otpError && !showEmailOtp && (
                  <div className="mt-3">
                    <FormError message={otpError} />
                  </div>
                )}

                {!isEmailVerified && showEmailOtp && (
                  <form
                    onSubmit={handleVerifyEmailOtp}
                    className="mt-4 pt-4 border-t border-border flex flex-col items-center gap-4 animate-fade-in"
                  >
                    <p className="text-xs text-text-muted">
                      Enter the 6-digit OTP sent to <strong className="text-text-primary">{user?.email}</strong>
                    </p>

                    <OtpInput value={otp} onChange={setOtp} />

                    {otpError && <FormError message={otpError} />}

                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
                      <Button type="submit" loading={verifyingOtp} className="h-10 text-sm">
                        Confirm OTP
                      </Button>
                    </div>

                    <div className="text-xs text-text-muted">
                      {count > 0 ? (
                        <span>
                          Resend OTP in{" "}
                          <strong className="text-text-primary">
                            0:{count.toString().padStart(2, "0")}
                          </strong>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={sendingOtp}
                          onClick={handleSendEmailOtp}
                          className="text-brand-orange font-semibold hover:underline disabled:opacity-50"
                        >
                          {sendingOtp ? "Sending..." : "Resend OTP"}
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>

              {/* Phone Verification Field */}
              <div className="p-4 rounded-xl border border-border bg-slate-50/60">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 flex-1">
                    <div className="w-10 h-10 rounded-full bg-brand-navy-light flex items-center justify-center text-brand-navy shrink-0">
                      <Phone size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-text-muted uppercase tracking-wide">
                        Phone Number
                      </p>
                      {isPhoneVerified ? (
                        <p className="text-sm font-semibold text-text-primary">
                          {countryCode} {parsedUserPhone.number}
                        </p>
                      ) : (
                        <div className="flex items-center gap-2 mt-1 max-w-xs">
                          <span className="text-xs font-medium text-text-muted bg-white border border-border rounded-lg px-2.5 py-1.5 whitespace-nowrap">
                            🇮🇳 {countryCode}
                          </span>
                          <input
                            type="tel"
                            maxLength={10}
                            placeholder="10-digit mobile number"
                            value={phoneInput}
                            onChange={(e) => setPhoneInput(e.target.value.replace(/\D/g, "").slice(0, 10))}
                            className="input-field h-9 text-sm py-1"
                          />
                        </div>
                      )}
                    </div>
                  </div>

                  {isPhoneVerified ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full bg-green-50 text-success border border-green-200 self-start sm:self-center">
                      <CheckCircle2 size={14} /> Verified
                    </span>
                  ) : (
                    <Button
                      type="button"
                      variant="navy"
                      onClick={handleSendPhoneOtp}
                      loading={sendingPhoneOtp}
                      className="sm:w-auto px-5 h-10 text-sm"
                    >
                      {showPhoneOtp ? "Resend OTP" : "Verify Phone"}
                    </Button>
                  )}
                </div>

                {phoneOtpInfo && !phoneOtpError && (
                  <p className="text-xs text-success mt-3 font-medium">✓ {phoneOtpInfo}</p>
                )}
                {phoneOtpError && !showPhoneOtp && (
                  <div className="mt-3">
                    <FormError message={phoneOtpError} />
                  </div>
                )}

                {!isPhoneVerified && showPhoneOtp && (
                  <form
                    onSubmit={handleVerifyPhoneOtp}
                    className="mt-4 pt-4 border-t border-border flex flex-col items-center gap-4 animate-fade-in"
                  >
                    <p className="text-xs text-text-muted">
                      Enter the 6-digit OTP sent to{" "}
                      <strong className="text-text-primary">
                        {countryCode} {phoneInput || parsedUserPhone.number}
                      </strong>
                    </p>

                    <OtpInput value={phoneOtp} onChange={setPhoneOtp} />

                    {phoneOtpError && <FormError message={phoneOtpError} />}

                    <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
                      <Button type="submit" variant="navy" loading={verifyingPhoneOtp} className="h-10 text-sm">
                        Confirm OTP
                      </Button>
                    </div>

                    <div className="text-xs text-text-muted">
                      {phoneCount > 0 ? (
                        <span>
                          Resend OTP in{" "}
                          <strong className="text-text-primary">
                            0:{phoneCount.toString().padStart(2, "0")}
                          </strong>
                        </span>
                      ) : (
                        <button
                          type="button"
                          disabled={sendingPhoneOtp}
                          onClick={handleSendPhoneOtp}
                          className="text-brand-orange font-semibold hover:underline disabled:opacity-50"
                        >
                          {sendingPhoneOtp ? "Sending..." : "Resend OTP"}
                        </button>
                      )}
                    </div>
                  </form>
                )}
              </div>
            </div>
          </section>
        )}

        {/* STAGE 2: Verified, Profile Not Completed -> Show Profile Completion Form */}
        {isFullyVerified && checkedProfileStatus && !isProfileCompleted && (
          <section className="auth-card animate-fade-in">
            <div className="flex items-center gap-2 mb-1">
              <Home size={20} className="text-brand-orange" />
              <h2 className="font-heading font-bold text-lg text-text-primary">
                Complete Customer Profile
              </h2>
            </div>
            <p className="text-text-muted text-sm mb-5">
              Your email and phone are verified. Add your primary service address to complete your profile.
            </p>

            <form onSubmit={handleProfileSave} className="flex flex-col gap-4" noValidate>
              {profileSuccess && (
                <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-success text-sm flex items-start gap-2">
                  <span>✓</span>
                  <span>{profileSuccess}</span>
                </div>
              )}
              <FormError message={profileApiError} />

              <AddressFormFields
                form={form}
                setForm={setForm}
                errors={profileErrors}
                locating={locating}
                onUseCurrentLocation={() =>
                  detectLocationFor(setForm, setProfileApiError, setProfileErrors)
                }
                includeProfilePicture
              />

              <div className="pt-2">
                <Button type="submit" loading={savingProfile}>
                  Complete Profile
                </Button>
              </div>
            </form>
          </section>
        )}

        {/* STAGE 3: Profile Completed -> Display Full User Profile & Saved Addresses */}
        {isFullyVerified && isProfileCompleted && (
          <>
            {/* User Account Details */}
            <section className="auth-card animate-fade-in">
              <h2 className="font-heading font-bold text-lg text-text-primary mb-4">
                Account Details
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-border flex items-center gap-3">
                  <Mail size={18} className="text-brand-orange shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-text-muted">Email</p>
                    <p className="font-semibold text-text-primary truncate">{user?.email}</p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-border flex items-center gap-3">
                  <Phone size={18} className="text-brand-navy shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs text-text-muted">Phone</p>
                    <p className="font-semibold text-text-primary">
                      {countryCode} {parsedUserPhone.number}
                    </p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-border flex items-center gap-3">
                  <ShieldCheck size={18} className="text-success shrink-0" />
                  <div>
                    <p className="text-xs text-text-muted">Account Type</p>
                    <p className="font-semibold text-text-primary capitalize">
                      {user?.role || "customer"}
                    </p>
                  </div>
                </div>
                <div className="p-3.5 rounded-xl bg-slate-50/70 border border-border flex items-center gap-3">
                  <Calendar size={18} className="text-text-muted shrink-0" />
                  <div>
                    <p className="text-xs text-text-muted">Member Since</p>
                    <p className="font-semibold text-text-primary">
                      {user?.createdAt
                        ? new Date(user.createdAt).toLocaleDateString(undefined, {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })
                        : "—"}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Saved Addresses */}
            <section className="auth-card animate-fade-in">
              <div className="flex items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="font-heading font-bold text-lg text-text-primary">
                    Saved Addresses
                  </h2>
                  <p className="text-xs text-text-muted">
                    Manage your service locations for bookings.
                  </p>
                </div>
                {addressMode === null && (
                  <Button
                    type="button"
                    onClick={openAddAddress}
                    className="w-auto px-4 h-10 text-sm"
                  >
                    <Plus size={16} /> Add Address
                  </Button>
                )}
              </div>

              <FormError message={addressSectionError} />

              {addressMode !== null && (
                <form
                  onSubmit={handleAddressFormSubmit}
                  className="mb-6 p-4 rounded-xl border border-border bg-slate-50/50 flex flex-col gap-4"
                  noValidate
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-heading font-semibold text-base text-text-primary">
                      {addressMode === "add" ? "Add New Address" : "Edit Address"}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setAddressMode(null)}
                      className="text-xs text-text-muted hover:text-text-primary font-medium"
                    >
                      Cancel
                    </button>
                  </div>

                  <FormError message={addrApiError} />

                  <AddressFormFields
                    form={addrForm}
                    setForm={setAddrForm}
                    errors={addrErrors}
                    locating={locating}
                    onUseCurrentLocation={() =>
                      detectLocationFor(setAddrForm, setAddrApiError, setAddrErrors)
                    }
                  />

                  <div className="flex gap-3 pt-1">
                    <Button type="submit" loading={savingAddr} className="h-10 text-sm">
                      {addressMode === "add" ? "Save Address" : "Update Address"}
                    </Button>
                  </div>
                </form>
              )}

              {loadingAddresses ? (
                <p className="text-sm text-text-muted py-4">Loading addresses...</p>
              ) : addresses.length === 0 ? (
                <p className="text-sm text-text-muted py-4">No saved addresses yet.</p>
              ) : (
                <div className="flex flex-col gap-3">
                  {addresses.map((addr) => (
                    <div
                      key={addr._id}
                      className={`p-4 rounded-xl border transition-colors ${
                        addr.isDefault
                          ? "border-brand-orange/40 bg-brand-orange-light/20"
                          : "border-border bg-slate-50/50"
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-white border border-border text-text-primary">
                              {addr.label}
                            </span>
                            {addr.isDefault && (
                              <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full bg-brand-orange-light text-brand-orange">
                                <Star size={11} /> Default
                              </span>
                            )}
                          </div>
                          <p className="text-sm font-medium text-text-primary pt-1">
                            {addr.houseNumber}, {addr.street}
                            {addr.landmark ? `, ${addr.landmark}` : ""}
                          </p>
                          <p className="text-xs text-text-muted">
                            {addr.city}, {addr.state} — {addr.pinCode}
                          </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          {!addr.isDefault && (
                            <button
                              type="button"
                              disabled={busyAddrId === addr._id}
                              onClick={() => handleSetDefaultAddress(addr._id)}
                              className="text-xs font-medium px-2.5 py-1.5 rounded-lg border border-border bg-white text-text-primary hover:border-brand-orange hover:text-brand-orange transition-colors disabled:opacity-50"
                            >
                              Set Default
                            </button>
                          )}
                          <button
                            type="button"
                            disabled={busyAddrId === addr._id}
                            onClick={() => openEditAddress(addr)}
                            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-border bg-white text-text-muted hover:text-text-primary transition-colors disabled:opacity-50"
                          >
                            <Edit2 size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            disabled={busyAddrId === addr._id}
                            onClick={() => handleDeleteAddress(addr._id)}
                            className="inline-flex items-center gap-1 text-xs font-medium px-2.5 py-1.5 rounded-lg border border-border bg-white text-error hover:bg-red-50 transition-colors disabled:opacity-50"
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>
    </div>
  );
};

export default ProfilePage;
