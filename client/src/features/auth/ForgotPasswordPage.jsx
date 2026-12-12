import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Mail } from "lucide-react";
import { InputField, Button, FormError, FixItLogo } from "../../components/ui";
import authAPI from "./authAPI";
import { isValidEmail } from "./validation";

const ForgotPasswordPage = () => {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [apiError, setApiError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email.trim()) { setError("Email is required"); return; }
    if (!isValidEmail(email)) { setError("Enter a valid email address"); return; }
    setError("");
    setApiError("");
    setIsLoading(true);
    try {
      await authAPI.sendPasswordResetOtp(email.trim());
      navigate("/reset-password", { state: { email: email.trim() } });
    } catch (requestError) {
      setApiError(
        requestError.response?.data?.message ||
        "Unable to send a password reset code. Please try again."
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
        <div className="flex justify-center mb-5">
          <div className="w-14 h-14 bg-brand-orange-light rounded-full flex items-center justify-center text-2xl">🔑</div>
        </div>
        <h1 className="font-heading font-bold text-2xl text-center text-text-primary">Forgot Password?</h1>
        <p className="text-text-muted text-sm text-center mt-2 mb-6">
          Enter your email and we&apos;ll send you a password reset code.
        </p>
        <FormError message={apiError} />
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <InputField
            label="Email Address" id="forgot-email" type="email"
            placeholder="Enter your email" value={email}
            onChange={(e) => setEmail(e.target.value)}
            icon={Mail} error={error}
          />
          <Button type="submit" loading={isLoading}>Send Reset Code</Button>
        </form>

        <Link
          to="/login"
          className="block text-center text-sm text-text-muted hover:text-brand-orange mt-5 transition-colors"
        >
          ← Back to Login
        </Link>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
