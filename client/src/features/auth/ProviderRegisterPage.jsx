import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Mail, User, Check } from "lucide-react";
import {
  InputField,
  PasswordInput,
  PasswordStrengthBar,
  Button,
  FormError,
  FixItLogo,
} from "../../components/ui";
import { registerUser, selectIsLoading, selectAuthError, clearError } from "./authSlice";
import {
  isValidEmail,
  isValidName,
  isValidNewPassword,
  isValidPhone,
  PASSWORD_ERROR_MESSAGE,
} from "./validation";

const STEPS = ["Personal Info", "Professional Info", "Location", "Documents"];

const ProviderRegisterPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const isLoading = useSelector(selectIsLoading);
  const apiError = useSelector(selectAuthError);

  const [step, setStep] = useState(0);
  const [form, setForm] = useState({
    // Step 1
    name: "", email: "", phone: "", password: "", confirmPassword: "",
    // Step 2
    businessName: "", serviceCategory: "", experience: "", bio: "",
    // Step 3
    state: "", city: "", pincode: "", address: "",
    // Step 4
    idProof: null, photo: null, certificate: null,
  });
  const [errors, setErrors] = useState({});

  useEffect(() => { dispatch(clearError()); }, [dispatch]);

  const set = (key) => (e) =>
    setForm((f) => ({
      ...f,
      [key]: e.target.files ? e.target.files[0] : e.target.value,
    }));

  const validateStep = () => {
    const e = {};
    if (step === 0) {
      if (!form.name.trim()) e.name = "Name is required";
      else if (!isValidName(form.name)) e.name = "Name must be at least 2 letters and contain only letters and spaces";
      if (!form.email.trim()) e.email = "Email is required";
      else if (!isValidEmail(form.email)) e.email = "Enter a valid email address";
      if (!form.phone) e.phone = "Phone is required";
      else if (!isValidPhone(form.phone)) e.phone = "Enter a valid 10-digit number";
      if (!form.password) e.password = "Password is required";
      else if (!isValidNewPassword(form.password)) e.password = PASSWORD_ERROR_MESSAGE;
      if (form.password !== form.confirmPassword) e.confirmPassword = "Passwords don't match";
    }
    if (step === 1) {
      if (!form.businessName.trim()) e.businessName = "Business name required";
      if (!form.serviceCategory) e.serviceCategory = "Select a service category";
      if (!form.experience) e.experience = "Years of experience required";
    }
    if (step === 2) {
      if (!form.state) e.state = "State is required";
      if (!form.city) e.city = "City is required";
      if (!form.pincode || !/^\d{6}$/.test(form.pincode)) e.pincode = "Valid 6-digit pincode";
      if (!form.address.trim()) e.address = "Address is required";
    }
    return e;
  };

  const nextStep = () => {
    const errs = validateStep();
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setStep((s) => s + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    [
      { key: "idProof", label: "Identity proof", required: true },
      { key: "photo", label: "Profile photograph", required: true },
      { key: "certificate", label: "Professional certificate", required: false },
    ].forEach(({ key, label, required }) => {
      const file = form[key];
      if (!file && required) {
        errs[key] = `${label} is required`;
      } else if (file && file.size > 5 * 1024 * 1024) {
        errs[key] = `${label} must be 5 MB or smaller`;
      } else if (
        file &&
        !file.type.startsWith("image/") &&
        file.type !== "application/pdf" &&
        !/\.(jpe?g|png|pdf)$/i.test(file.name)
      ) {
        errs[key] = `${label} must be a JPG, PNG, or PDF file`;
      }
    });
    if (Object.keys(errs).length) {
      setErrors(errs);
      return;
    }

    setErrors({});
    const result = await dispatch(
      registerUser({
        name: form.name,
        email: form.email,
        phone: form.phone,
        password: form.password,
        role: "provider",
      })
    );
    if (registerUser.fulfilled.match(result)) {
      navigate("/login", { state: { registered: true } });
    }
  };

  const SERVICE_CATEGORIES = [
    "Electrician", "Plumber", "AC Technician", "Carpenter",
    "Painter", "Cleaner", "Pest Control", "CCTV / Security",
  ];
  const STATES = [
    "Delhi", "Maharashtra", "Karnataka", "Tamil Nadu",
    "Uttar Pradesh", "Gujarat", "West Bengal", "Rajasthan",
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Sticky header with stepper */}
      <header className="sticky top-0 z-10 bg-white border-b border-border px-6 py-4 flex items-center justify-between shadow-sm">
        <FixItLogo size="sm" />

        {/* Stepper */}
        <div className="flex items-center gap-2">
          {STEPS.map((label, i) => (
            <div key={i} className="flex items-center gap-2">
              <div className="flex flex-col items-center">
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                    ${i < step ? "bg-brand-navy text-white" : i === step ? "bg-brand-orange text-white" : "bg-white border-2 border-border text-text-muted"}`}
                >
                  {i < step ? <Check size={14} /> : i + 1}
                </div>
                <span className={`text-[10px] mt-1 hidden sm:block font-medium ${i === step ? "text-brand-orange" : i < step ? "text-brand-navy" : "text-text-muted"}`}>
                  {label}
                </span>
              </div>
              {i < STEPS.length - 1 && (
                <div className={`w-10 h-0.5 mb-4 ${i < step ? "bg-brand-navy" : "bg-border"}`} />
              )}
            </div>
          ))}
        </div>

        <button
          type="button"
          onClick={() => navigate("/register")}
          className="text-sm text-text-muted hover:text-brand-orange"
        >
          Save & Exit
        </button>
      </header>

      {/* Form body */}
      <main className="max-w-xl mx-auto px-4 py-10">
        <FormError message={apiError} />

        {/* Step 1 — Personal Info */}
        {step === 0 && (
          <div className="animate-slide-up">
            <h2 className="font-heading font-bold text-2xl text-text-primary">Personal Information</h2>
            <p className="text-text-muted mt-1 mb-6">Tell us about yourself to get started.</p>
            <div className="flex flex-col gap-4">
              <InputField label="Full Name" id="p-name" placeholder="Your full name" value={form.name} onChange={set("name")} icon={User} error={errors.name} />
              <InputField label="Email Address" id="p-email" type="email" placeholder="Your email" value={form.email} onChange={set("email")} icon={Mail} error={errors.email} />
              <div className="flex flex-col gap-1">
                <label className="form-label">Phone Number</label>
                <div className="flex">
                  <div className="flex items-center gap-1 h-12 px-3 bg-slate-50 border border-border border-r-0 rounded-l-lg text-sm text-text-muted font-medium">🇮🇳 +91</div>
                  <input type="tel" maxLength={10} placeholder="10-digit number" value={form.phone} onChange={set("phone")} className={`input-field rounded-l-none flex-1 ${errors.phone ? "error" : ""}`} />
                </div>
                {errors.phone && <p className="text-xs text-error">⚠ {errors.phone}</p>}
              </div>
              <div>
                <PasswordInput label="Password" id="p-pass" placeholder="Create password" value={form.password} onChange={set("password")} error={errors.password} />
                <PasswordStrengthBar password={form.password} />
              </div>
              <PasswordInput label="Confirm Password" id="p-conf" placeholder="Confirm password" value={form.confirmPassword} onChange={set("confirmPassword")} error={errors.confirmPassword} />
            </div>
          </div>
        )}

        {/* Step 2 — Professional Info */}
        {step === 1 && (
          <div className="animate-slide-up">
            <h2 className="font-heading font-bold text-2xl text-text-primary">Professional Information</h2>
            <p className="text-text-muted mt-1 mb-6">Tell customers about your skills and business.</p>
            <div className="flex flex-col gap-4">
              <InputField label="Business / Professional Name" id="business" placeholder="e.g. Raju Electrical Services" value={form.businessName} onChange={set("businessName")} error={errors.businessName} />
              <div className="flex flex-col gap-1">
                <label className="form-label">Service Category</label>
                <select value={form.serviceCategory} onChange={set("serviceCategory")} className={`input-field ${errors.serviceCategory ? "error" : ""}`}>
                  <option value="">Select your primary service</option>
                  {SERVICE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
                {errors.serviceCategory && <p className="text-xs text-error">⚠ {errors.serviceCategory}</p>}
              </div>
              <div className="flex flex-col gap-1">
                <label className="form-label">Years of Experience</label>
                <select value={form.experience} onChange={set("experience")} className={`input-field ${errors.experience ? "error" : ""}`}>
                  <option value="">Select experience</option>
                  {["Less than 1 year","1–2 years","3–5 years","6–10 years","10+ years"].map((o) => <option key={o} value={o}>{o}</option>)}
                </select>
                {errors.experience && <p className="text-xs text-error">⚠ {errors.experience}</p>}
              </div>
              <div className="flex flex-col gap-1">
                <label className="form-label">Short Professional Description</label>
                <textarea rows={3} placeholder="Brief description of your services and expertise..." value={form.bio} onChange={set("bio")} className="input-field h-auto resize-none py-3" />
              </div>
            </div>
          </div>
        )}

        {/* Step 3 — Location */}
        {step === 2 && (
          <div className="animate-slide-up">
            <h2 className="font-heading font-bold text-2xl text-text-primary">Service Location</h2>
            <p className="text-text-muted mt-1 mb-6">Help customers find you in their area.</p>
            <div className="flex flex-col gap-4">
              <div className="flex flex-col gap-1">
                <label className="form-label">State</label>
                <select value={form.state} onChange={set("state")} className={`input-field ${errors.state ? "error" : ""}`}>
                  <option value="">Select state</option>
                  {STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                </select>
                {errors.state && <p className="text-xs text-error">⚠ {errors.state}</p>}
              </div>
              <InputField label="City" id="city" placeholder="Your city" value={form.city} onChange={set("city")} error={errors.city} />
              <InputField label="Pincode" id="pin" placeholder="6-digit pincode" value={form.pincode} onChange={set("pincode")} error={errors.pincode} />
              <div className="flex flex-col gap-1">
                <label className="form-label">Complete Address</label>
                <textarea rows={3} placeholder="House/flat no, street, landmark..." value={form.address} onChange={set("address")} className="input-field h-auto resize-none py-3" />
                {errors.address && <p className="text-xs text-error">⚠ {errors.address}</p>}
              </div>
            </div>
          </div>
        )}

        {/* Step 4 — Documents */}
        {step === 3 && (
          <div className="animate-slide-up">
            <h2 className="font-heading font-bold text-2xl text-text-primary">Document Verification</h2>
            <p className="text-text-muted mt-1 mb-6">Upload documents to verify your identity and get verified badge.</p>
            <div className="flex flex-col gap-5">
              {[
                { key: "idProof", label: "Aadhaar / Identity Proof", required: true },
                { key: "photo", label: "Profile Photograph", required: true },
                { key: "certificate", label: "Professional Certificate", required: false },
              ].map(({ key, label, required }) => (
                <div key={key}>
                  <label className="form-label">{label} {required && <span className="text-brand-orange">*</span>} {!required && <span className="text-text-placeholder text-xs">(Optional)</span>}</label>
                  <label className="flex flex-col items-center justify-center border-2 border-dashed border-border rounded-xl p-6 cursor-pointer hover:border-brand-orange hover:bg-brand-orange-light/50 transition-all">
                    <span className="text-3xl mb-2">☁️</span>
                    <span className="text-sm font-medium text-text-primary">Click to upload or drag & drop</span>
                    <span className="text-xs text-text-muted mt-1">JPG, PNG, PDF – Max 5MB</span>
                    {form[key] && <span className="text-xs text-success mt-2 font-medium">✓ {form[key].name}</span>}
                    <input type="file" accept="image/*,.pdf" className="hidden" onChange={set(key)} />
                  </label>
                  {errors[key] && <p className="text-xs text-error mt-1">⚠ {errors[key]}</p>}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Navigation */}
        <div className="flex gap-3 mt-8">
          {step > 0 && (
            <button
              type="button"
              onClick={() => setStep((s) => s - 1)}
              className="flex-1 h-12 border border-border text-text-primary rounded-lg hover:bg-background transition font-medium text-sm"
            >
              ← Back
            </button>
          )}
          {step < 3 ? (
            <Button onClick={nextStep} className="flex-1">
              Continue →
            </Button>
          ) : (
            <Button onClick={handleSubmit} loading={isLoading} className="flex-1">
              Submit for Verification
            </Button>
          )}
        </div>

        <p className="text-center text-xs text-text-muted mt-4 flex items-center justify-center gap-1">
          🔒 Your information is encrypted and secure.
          <span className="text-text-placeholder">Step {step + 1} of {STEPS.length}</span>
        </p>
      </main>
    </div>
  );
};

export default ProviderRegisterPage;
