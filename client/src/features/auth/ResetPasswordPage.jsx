import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { CheckCircle2, Mail } from "lucide-react";
import {
  InputField,
  PasswordInput,
  PasswordStrengthBar,
  Button,
  FixItLogo,
  FormError,
} from "../../components/ui";
import authAPI from "./authAPI";
import {
  isValidEmail,
  isValidNewPassword,
  PASSWORD_ERROR_MESSAGE,
} from "./validation";
import { requirements } from "../../components/ui/passwordRequirements";

const ResetPasswordPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState(location.state?.email || "");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = {};
    if (!email.trim()) e2.email = "Email is required";
    else if (!isValidEmail(email)) e2.email = "Enter a valid email address";
    if (!/^\d{6}$/.test(otp)) e2.otp = "Enter the 6-digit code sent to your email";
    if (!password) e2.password = "Password is required";
    else if (!isValidNewPassword(password)) e2.password = PASSWORD_ERROR_MESSAGE;
    if (password !== confirm) e2.confirm = "Passwords don't match";
    if (Object.keys(e2).length) { setErrors(e2); return; }
    setErrors({});
    setApiError("");
    setIsLoading(true);
    try {
      await authAPI.resetPassword({ email: email.trim(), otp, password });
      setSuccess(true);
    } catch (requestError) {
      setApiError(
        requestError.response?.data?.message ||
        "Unable to reset your password. Please try again."
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-4 py-12">
      <div className="mb-8">
        <FixItLogo size="lg" />
      </div>

      <div className="auth-card w-full max-w-sm">
        {!success ? (
          <>
            <div className="flex justify-center mb-5">
              <div className="w-14 h-14 bg-brand-orange-light rounded-full flex items-center justify-center text-2xl">🔒</div>
            </div>
            <h1 className="font-heading font-bold text-2xl text-center text-text-primary">Reset Your Password</h1>
            <p className="text-text-muted text-sm text-center mt-2 mb-6">Enter the code sent to your email and choose a new password.</p>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <FormError message={apiError} />
              <InputField
                label="Email Address" id="reset-email" type="email"
                placeholder="Enter your email" value={email}
                onChange={(e) => setEmail(e.target.value)}
                icon={Mail} error={errors.email}
              />
              <InputField
                label="6-Digit Reset Code" id="reset-otp" type="text"
                inputMode="numeric" maxLength={6} placeholder="Enter reset code"
                value={otp} onChange={(e) => setOtp(e.target.value)}
                error={errors.otp}
              />
              <div>
                <PasswordInput
                  label="New Password" id="new-pass" placeholder="Enter new password"
                  value={password} onChange={(e) => setPassword(e.target.value)}
                  error={errors.password}
                />
                <PasswordStrengthBar password={password} />
              </div>
              <PasswordInput
                label="Confirm Password" id="conf-pass" placeholder="Re-enter password"
                value={confirm} onChange={(e) => setConfirm(e.target.value)}
                error={errors.confirm}
              />

              {/* Requirements checklist */}
              {password && (
                <ul className="space-y-1 mt-1">
                  {requirements.map((requirement) => (
                    <li key={requirement.id} className="flex items-center gap-2 text-xs">
                      <span className={requirement.test(password) ? "text-success" : "text-text-placeholder"}>
                        {requirement.test(password) ? "✓" : "○"}
                      </span>
                      <span className={requirement.test(password) ? "text-text-primary" : "text-text-placeholder"}>
                        {requirement.label}
                      </span>
                    </li>
                  ))}
                </ul>
              )}

              <Button type="submit" loading={isLoading}>Reset Password</Button>
            </form>
          </>
        ) : (
          <div className="flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-green-50 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 size={32} className="text-success" />
            </div>
            <h2 className="font-heading font-bold text-2xl text-text-primary">Password Changed!</h2>
            <p className="text-text-muted text-sm mt-2 mb-6">Your password has been successfully updated.</p>
            <button
              className="btn-navy"
              onClick={() => navigate("/login")}
            >
              Sign In with New Password
            </button>
          </div>
        )}

        {!success && (
          <>
            <Link to="/forgot-password" className="block text-center text-sm text-brand-orange hover:underline mt-5">
              Request a new reset code
            </Link>
            <Link to="/login" className="block text-center text-sm text-text-muted hover:text-brand-orange mt-3">
              ← Back to Login
            </Link>
          </>
        )}
      </div>
    </div>
  );
};

export default ResetPasswordPage;
