import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Lock,
  LogOut,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  User,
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

  // Personal information form state
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: parsedUserPhone.number,
    address: "",
    city: "",
    pincode: "",
  });
  const [profileErrors, setProfileErrors] = useState({});
  const [profileSuccess, setProfileSuccess] = useState("");

  useEffect(() => {
    if (user) {
      const parsed = splitPhone(user.phone);
      setCountryCode(parsed.countryCode);
      setPhoneInput((prev) => prev || parsed.number);
      setForm((prev) => ({
        ...prev,
        name: prev.name || user.name || "",
        phone: prev.phone || parsed.number,
      }));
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

  const handleProfileSave = (e) => {
    e.preventDefault();
    if (!isFullyVerified) return;

    const errs = {};
    if (!form.name.trim()) errs.name = "Full name is required";
    if (form.phone && !/^\d{10}$/.test(form.phone)) errs.phone = "Enter a valid 10-digit phone number";
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) errs.pincode = "Enter a valid 6-digit pincode";

    if (Object.keys(errs).length) {
      setProfileErrors(errs);
      setProfileSuccess("");
      return;
    }

    setProfileErrors({});
    setProfileSuccess("Profile details saved! (Ready to sync once profile API is connected.)");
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

        {/* Section 2: Personal Information (Complete Profile) */}
        <section className="auth-card">
          <div className="flex items-center justify-between gap-2 mb-1">
            <div className="flex items-center gap-2">
              <User size={20} className="text-brand-orange" />
              <h2 className="font-heading font-bold text-lg text-text-primary">
                Personal Information
              </h2>
            </div>
            {!isFullyVerified && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-2.5 py-1 rounded-full">
                <Lock size={12} /> Verify email &amp; phone to unlock
              </span>
            )}
          </div>
          <p className="text-text-muted text-sm mb-5">
            Complete your personal details so FixIt professionals can reach you easily.
          </p>

          <form onSubmit={handleProfileSave} className="flex flex-col gap-4" noValidate>
            {profileSuccess && (
              <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-success text-sm flex items-start gap-2">
                <span>✓</span>
                <span>{profileSuccess}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="Full Name"
                id="profile-name"
                placeholder="Enter your full name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                icon={User}
                error={profileErrors.name}
                disabled={!isFullyVerified}
              />

              <InputField
                label="Phone Number"
                id="profile-phone"
                type="tel"
                maxLength={10}
                placeholder="10-digit mobile number"
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                icon={Phone}
                error={profileErrors.phone}
                disabled={!isFullyVerified}
              />
            </div>

            <InputField
              label="Street Address"
              id="profile-address"
              placeholder="House/flat no, street, landmark"
              value={form.address}
              onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              icon={MapPin}
              disabled={!isFullyVerified}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputField
                label="City"
                id="profile-city"
                placeholder="Your city"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                disabled={!isFullyVerified}
              />

              <InputField
                label="Pincode"
                id="profile-pincode"
                maxLength={6}
                placeholder="6-digit pincode"
                value={form.pincode}
                onChange={(e) => setForm((f) => ({ ...f, pincode: e.target.value }))}
                error={profileErrors.pincode}
                disabled={!isFullyVerified}
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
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
