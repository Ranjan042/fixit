import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Mail } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import {
  InputField,
  PasswordInput,
  Button,
  FormError,
  FixItLogo,
  PasswordStrengthBar,
} from "../../components/ui";
import {
  loginUser,
  selectIsLoading,
  selectAuthError,
  selectIsAuthenticated,
  clearError,
} from "./authSlice";
import { isValidEmail } from "./validation";

const LoginPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectAuthError);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const justRegistered = location.state?.registered;

  const [form, setForm] = useState({ email: "", password: "", remember: false });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  const validate = () => {
    const e = {};
    if (!form.email.trim()) e.email = "Email is required";
    else if (!isValidEmail(form.email)) e.email = "Enter a valid email address";
    if (!form.password) e.password = "Password is required";
    else if (form.password.length < 8 || form.password.length > 64) {
      e.password = "Password must be between 8 and 64 characters";
    }
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    const result = await dispatch(loginUser({ email: form.email, password: form.password }));
    if (loginUser.fulfilled.match(result)) {
      navigate("/dashboard", { replace: true });
    }
  };

  return (
    <AuthLayout>
      {/* Mobile logo */}
      <div className="lg:hidden mb-8">
        <FixItLogo />
      </div>

      <h1 className="font-heading font-bold text-3xl text-text-primary">Welcome Back</h1>
      <p className="text-text-muted mt-2 text-base">Sign in to continue to FixIt.</p>

      <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate>
        {justRegistered && !error && (
          <div className="p-3 rounded-lg bg-green-50 border border-green-200 text-success text-sm flex items-start gap-2 animate-fade-in">
            <span>✓</span>
            <span>Account created! Sign in to verify your email and continue.</span>
          </div>
        )}
        <FormError message={error} />

        <InputField
          label="Email Address"
          id="email"
          type="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
          icon={Mail}
          error={errors.email}
        />

        <div>
         
          <PasswordInput
            id="password"
            placeholder="••••••••"
            value={form.password}
            onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
            error={errors.password}
          />
          <PasswordStrengthBar password={form.password}  />
           <div className="flex items-center justify-between mb-1.5 mt-1.5">
            {/* <label htmlFor="password" className="form-label mb-0">Password</label> */}
            <Link to="/forgot-password" className="text-sm text-brand-orange hover:underline font-medium">
              Forgot Password?
            </Link>
          </div>
        </div>

        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={form.remember}
            onChange={(e) => setForm((f) => ({ ...f, remember: e.target.checked }))}
            className="w-4 h-4 rounded accent-brand-orange"
          />
          <span className="text-sm text-text-muted">Remember me for 30 days</span>
        </label>

        <Button type="submit" loading={isLoading}>
          Sign In →
        </Button>

        <div className="relative flex items-center gap-3">
          <div className="flex-1 border-t border-border" />
          <span className="text-xs font-semibold text-text-placeholder uppercase">OR</span>
          <div className="flex-1 border-t border-border" />
        </div>

        {/* Google SSO — handled by backend OAuth when implemented */}
        <button
          type="button"
          className="btn-secondary"
          onClick={() => alert("Google OAuth coming soon")}
        >
          <svg width="18" height="18" viewBox="0 0 48 48">
            <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.5l6.8-6.8C35.8 2.5 30.3 0 24 0 14.6 0 6.6 5.6 2.6 13.8l7.9 6.1C12.3 13.6 17.6 9.5 24 9.5z"/>
            <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.2-.4-4.7H24v9h12.7c-.6 3-2.3 5.6-4.9 7.3l7.7 6c4.5-4.2 7-10.3 7-17.6z"/>
            <path fill="#FBBC05" d="M10.5 28.6A14.4 14.4 0 0 1 9.5 24c0-1.6.3-3.1.9-4.6l-7.9-6.1A23.9 23.9 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.2z"/>
            <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.7-6c-2.1 1.4-4.9 2.3-8.2 2.3-6.4 0-11.7-4.1-13.6-9.9l-7.9 6.1C6.6 42.4 14.6 48 24 48z"/>
          </svg>
          Continue with Google
        </button>
      </form>

      <p className="text-center text-sm text-text-muted mt-6">
        Don&apos;t have an account?{" "}
        <Link to="/register" className="text-brand-orange font-semibold hover:underline">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
};

export default LoginPage;
