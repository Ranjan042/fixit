import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Crosshair,
  Home,
  Image as ImageIcon,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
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

const ProfilePage = () => {
  const user = useSelector(selectUser);
  const dispatch = useDispatch();
  const navigate = useNavigate();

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

  // Customer profile completion form state
  const [form, setForm] = useState({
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
    isDefault: true,
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileApiError, setProfileApiError] = useState("");
  const [profileSuccess, setProfileSuccess] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [locating, setLocating] = useState(false);

  useEffect(() => {
    if (user) {
      const parsed = splitPhone(user.phone);
      setCountryCode(parsed.countryCode);
      setPhoneInput((prev) => prev || parsed.number);
    }
  }, [user]);

  const handleLogout = async () => {
    await dispatch(logoutUser());
    navigate("/login", { replace: true });
  };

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
      setOtpInfo("Email verified successfully! You can now complete your profile.");
    } else {
      const msg = result.payload?.message || "Invalid OTP";
      setOtpError(msg);
      if (msg.toLowerCase().includes("expired") || msg.toLowerCase().includes("maximum")) {
        setOtp(Array(6).fill(""));
      }
    }
  };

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

  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      setProfileApiError("Geolocation is not supported by your browser.");
      return;
    }
    setProfileApiError("");
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setForm((f) => ({
          ...f,
          longitude: Number(position.coords.longitude.toFixed(6)).toString(),
          latitude: Number(position.coords.latitude.toFixed(6)).toString(),
        }));
        setProfileErrors((e) => ({ ...e, location: undefined }));
        setLocating(false);
      },
      (err) => {
        setProfileApiError(err.message || "Unable to fetch your current location.");
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!isFullyVerified) return;

    const errs = {};
    if (!["Home", "Work", "Other"].includes(form.label)) errs.label = "Select Home, Work, or Other";
    if (!form.houseNumber.trim()) errs.houseNumber = "House number is required";
    if (!form.street.trim()) errs.street = "Street is required";
    if (!form.city.trim()) errs.city = "City is required";
    if (!form.state.trim()) errs.state = "State is required";
    if (!/^\d{6}$/.test(form.pinCode.trim())) errs.pinCode = "Pin code must be a 6-digit number";

    if (form.profilePicture.trim()) {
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

    if (Object.keys(errs).length) {
      setProfileErrors(errs);
      setProfileApiError("");
      setProfileSuccess("");
      return;
    }

    const payload = {
      label: form.label,
      houseNumber: form.houseNumber.trim(),
      street: form.street.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pinCode: form.pinCode.trim(),
      isDefault: Boolean(form.isDefault),
    };

    if (form.landmark.trim()) payload.landmark = form.landmark.trim();
    if (form.profilePicture.trim()) payload.profilePicture = form.profilePicture.trim();
    if (hasLon && hasLat) {
      payload.location = {
        coordinates: [Number(form.longitude), Number(form.latitude)],
      };
    }

    setProfileErrors({});
    setProfileApiError("");
    setProfileSuccess("");
    setSavingProfile(true);

    const result = await dispatch(createCustomerProfile(payload));
    setSavingProfile(false);

    if (createCustomerProfile.fulfilled.match(result)) {
      setProfileSuccess(result.payload?.message || "Customer profile created successfully!");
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

  const isEmailVerified = Boolean(user?.isEmailVerified);
  const isPhoneVerified = Boolean(user?.isPhoneVerified);
  const isFullyVerified = isEmailVerified && isPhoneVerified;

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
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: Verification (Email + Phone) */}
        <section className="auth-card">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck size={20} className="text-brand-orange" />
            <h2 className="font-heading font-bold text-lg text-text-primary">
              Account Verification
            </h2>
          </div>
          <p className="text-text-muted text-sm mb-5">
            Verify your contact details below to unlock full profile completion.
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

              {/* Inline OTP Entry */}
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
                    <Button
                      type="submit"
                      loading={verifyingOtp}
                      className="h-10 text-sm"
                    >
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

              {/* Inline Phone OTP Entry */}
              {!isPhoneVerified && showPhoneOtp && (
                <form
                  onSubmit={handleVerifyPhoneOtp}
                  className="mt-4 pt-4 border-t border-border flex flex-col items-center gap-4 animate-fade-in"
                >
                  <p className="text-xs text-text-muted">
                    Enter the 6-digit OTP sent to{" "}
                    <strong className="text-text-primary">{phoneInput || user?.phone}</strong>
                  </p>

                  <OtpInput value={phoneOtp} onChange={setPhoneOtp} />

                  {phoneOtpError && <FormError message={phoneOtpError} />}

                  <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-xs">
                    <Button
                      type="submit"
                      variant="navy"
                      loading={verifyingPhoneOtp}
                      className="h-10 text-sm"
                    >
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

        {/* Section 2: Customer Profile Completion */}
        <section className="auth-card">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <Home size={20} className="text-brand-orange" />
              <h2 className="font-heading font-bold text-lg text-text-primary">
                Complete Customer Profile
              </h2>
            </div>
            {!isFullyVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                <Lock size={12} /> Verify email &amp; phone to unlock
              </span>
            )}
          </div>
          <p className="text-text-muted text-sm mb-5">
            Add your primary service address and profile details to complete your customer account.
          </p>

          <form onSubmit={handleProfileSave} className="flex flex-col gap-4" noValidate>
            {profileSuccess && (
              <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-success text-sm flex items-start gap-2">
                <span>✓</span>
                <span>{profileSuccess}</span>
              </div>
            )}
            <FormError message={profileApiError} />

            {/* Address Label */}
            <div className="flex flex-col gap-1.5">
              <label className="form-label">Address Label</label>
              <div className="flex gap-2">
                {["Home", "Work", "Other"].map((option) => (
                  <button
                    key={option}
                    type="button"
                    disabled={!isFullyVerified}
                    onClick={() => setForm((f) => ({ ...f, label: option }))}
                    className={`px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                      form.label === option
                        ? "bg-brand-orange text-white border-brand-orange"
                        : "bg-white text-text-muted border-border hover:border-brand-orange"
                    } ${!isFullyVerified ? "opacity-50 cursor-not-allowed" : ""}`}
                  >
                    {option}
                  </button>
                ))}
              </div>
              {profileErrors.label && <p className="text-xs text-error">⚠ {profileErrors.label}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="House / Flat Number"
                id="profile-house-number"
                placeholder="e.g. House No. 123"
                value={form.houseNumber}
                onChange={(e) => setForm((f) => ({ ...f, houseNumber: e.target.value }))}
                icon={Home}
                error={profileErrors.houseNumber}
                disabled={!isFullyVerified}
              />

              <InputField
                label="Street"
                id="profile-street"
                placeholder="e.g. Main Road"
                value={form.street}
                onChange={(e) => setForm((f) => ({ ...f, street: e.target.value }))}
                icon={MapPin}
                error={profileErrors.street}
                disabled={!isFullyVerified}
              />
            </div>

            <InputField
              label="Landmark (Optional)"
              id="profile-landmark"
              placeholder="e.g. Near Bus Stand"
              value={form.landmark}
              onChange={(e) => setForm((f) => ({ ...f, landmark: e.target.value }))}
              error={profileErrors.landmark}
              disabled={!isFullyVerified}
            />

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <InputField
                label="City"
                id="profile-city"
                placeholder="e.g. Daltonganj"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                error={profileErrors.city}
                disabled={!isFullyVerified}
              />

              <InputField
                label="State"
                id="profile-state"
                placeholder="e.g. Jharkhand"
                value={form.state}
                onChange={(e) => setForm((f) => ({ ...f, state: e.target.value }))}
                error={profileErrors.state}
                disabled={!isFullyVerified}
              />

              <InputField
                label="Pin Code"
                id="profile-pincode"
                maxLength={6}
                placeholder="e.g. 822101"
                value={form.pinCode}
                onChange={(e) => setForm((f) => ({ ...f, pinCode: e.target.value.replace(/\D/g, "").slice(0, 6) }))}
                error={profileErrors.pinCode}
                disabled={!isFullyVerified}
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
                  disabled={!isFullyVerified || locating}
                  onClick={handleUseCurrentLocation}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-lg border border-brand-orange text-brand-orange hover:bg-brand-orange-light transition-colors disabled:opacity-50 self-start sm:self-center"
                >
                  <Crosshair size={14} />
                  {locating ? "Detecting..." : "Use Current Location"}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <InputField
                  label="Longitude"
                  id="profile-longitude"
                  placeholder="e.g. 84.0667"
                  value={form.longitude}
                  onChange={(e) => setForm((f) => ({ ...f, longitude: e.target.value }))}
                  disabled={!isFullyVerified}
                />
                <InputField
                  label="Latitude"
                  id="profile-latitude"
                  placeholder="e.g. 24.0333"
                  value={form.latitude}
                  onChange={(e) => setForm((f) => ({ ...f, latitude: e.target.value }))}
                  disabled={!isFullyVerified}
                />
              </div>
              {profileErrors.location && <p className="text-xs text-error">⚠ {profileErrors.location}</p>}
            </div>

            <InputField
              label="Profile Picture URL (Optional)"
              id="profile-picture"
              type="url"
              placeholder="https://example.com/profile.jpg"
              value={form.profilePicture}
              onChange={(e) => setForm((f) => ({ ...f, profilePicture: e.target.value }))}
              icon={ImageIcon}
              error={profileErrors.profilePicture}
              disabled={!isFullyVerified}
            />

            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={form.isDefault}
                disabled={!isFullyVerified}
                onChange={(e) => setForm((f) => ({ ...f, isDefault: e.target.checked }))}
                className="w-4 h-4 rounded accent-brand-orange"
              />
              <span className="text-sm text-text-muted">Set as default service address</span>
            </label>

            <div className="pt-2">
              <Button
                type="submit"
                loading={savingProfile}
                disabled={!isFullyVerified}
                className={!isFullyVerified ? "opacity-50 cursor-not-allowed" : ""}
              >
                {isFullyVerified ? "Complete Profile" : "Verify Email & Phone Above to Complete Profile"}
              </Button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
};

export default ProfilePage;
