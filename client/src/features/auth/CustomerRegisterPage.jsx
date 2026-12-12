import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Mail, User } from "lucide-react";
import AuthLayout from "../../components/layout/AuthLayout";
import {
  InputField,
  PasswordInput,
  PasswordStrengthBar,
  Button,
  FormError,
} from "../../components/ui";
import { registerUser, selectIsLoading, selectAuthError, clearError } from "./authSlice";
import {
  isValidEmail,
  isValidName,
  isValidNewPassword,
  isValidPhone,
  PASSWORD_ERROR_MESSAGE,
} from "./validation";

const CustomerRegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoading = useSelector(selectIsLoading);
  const apiError = useSelector(selectAuthError);

  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => { dispatch(clearError()); }, [dispatch]);

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    else if (!isValidName(form.name)) e.name = "Name must be at least 2 letters and contain only letters and spaces";
    if (!form.email.trim()) e.email = "Email is required";
    else if (!isValidEmail(form.email)) e.email = "Enter a valid email address";
    if (!form.phone) e.phone = "Phone is required";
    else if (!isValidPhone(form.phone)) e.phone = "Enter a valid 10-digit number";
    if (!form.password) e.password = "Password is required";
    else if (!isValidNewPassword(form.password)) e.password = PASSWORD_ERROR_MESSAGE;
    if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords don't match";
    if (!form.agree) e.agree = "Please accept the Terms";
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    console.log("Validation errors:", errs); // Debugging line
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});

    const result = await dispatch(
      registerUser({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: "customer",
      })
    );

    console.log("Dispatch result:", result); // Debugging line
    if (registerUser.fulfilled.match(result)) {
      navigate("/login", { state: { registered: true } });
    }
  };

  return (
    <AuthLayout
      headline="Thousands of trusted professionals, one app."
      subtitle="Join the growing community of homeowners who trust FixIt."
    >
      <h1 className="font-heading font-bold text-3xl text-text-primary">Create Account</h1>
      <p className="text-text-muted mt-2">Join thousands of homeowners using FixIt.</p>

      {/* Google sign up */}
      <button
        type="button"
        className="btn-secondary mt-6"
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

      <div className="relative flex items-center gap-3 my-5">
        <div className="flex-1 border-t border-border" />
        <span className="text-xs font-semibold text-text-placeholder uppercase">OR</span>
        <div className="flex-1 border-t border-border" />
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
        <FormError message={apiError} />

        <InputField
          label="Full Name" id="name" placeholder="Enter your full name"
          value={form.name} onChange={set("name")} icon={User} error={errors.name}
        />
        <InputField
          label="Email Address" id="email" type="email" placeholder="Enter your email"
          value={form.email} onChange={set("email")} icon={Mail} error={errors.email}
        />

        {/* Phone with +91 prefix */}
        <div className="flex flex-col gap-1">
          <label className="form-label">Phone Number</label>
          <div className="flex">
            <div className="flex items-center gap-1.5 h-12 px-3 bg-slate-50 border border-border border-r-0 rounded-l-lg text-sm text-text-muted font-medium whitespace-nowrap">
              🇮🇳 +91
            </div>
            <input
              type="tel"
              maxLength={10}
              placeholder="10-digit mobile number"
              value={form.phone}
              onChange={set("phone")}
              className={`input-field rounded-l-none flex-1 ${errors.phone ? "error" : ""}`}
            />
          </div>
          {errors.phone && <p className="text-xs text-error">⚠ {errors.phone}</p>}
        </div>

        <div>
          <PasswordInput
            label="Password" id="reg-password" placeholder="Create a strong password"
            value={form.password} onChange={set("password")} error={errors.password}
          />
          <PasswordStrengthBar password={form.password} />
        </div>

        <PasswordInput
          label="Confirm Password" id="conf-password" placeholder="Re-enter your password"
          value={form.confirmPassword} onChange={set("confirmPassword")}
          error={errors.confirmPassword}
          success={
            form.confirmPassword && form.password === form.confirmPassword
              ? "Passwords match"
              : ""
          }
        />

        <div>
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={form.agree}
              onChange={set("agree")}
              className="mt-0.5 w-4 h-4 accent-brand-orange"
            />
            <span className="text-sm text-text-muted">
              I agree to the{" "}
              <Link to="/terms" className="text-brand-orange hover:underline">Terms of Service</Link>
              {" "}and{" "}
              <Link to="/privacy" className="text-brand-orange hover:underline">Privacy Policy</Link>
            </span>
          </label>
          {errors.agree && <p className="text-xs text-error mt-1">⚠ {errors.agree}</p>}
        </div>

        <Button type="submit" loading={isLoading}>
          Create Account
        </Button>
      </form>

      <p className="text-center text-sm text-text-muted mt-5">
        Already have an account?{" "}
        <Link to="/login" className="text-brand-orange font-semibold hover:underline">Sign in</Link>
      </p>
    </AuthLayout>
  );
};

export default CustomerRegisterPage;
