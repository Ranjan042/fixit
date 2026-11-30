const levels = [
  { label: "Weak", color: "bg-error", min: 1 },
  { label: "Fair", color: "bg-yellow-400", min: 2 },
  { label: "Good", color: "bg-blue-500", min: 3 },
  { label: "Strong", color: "bg-success", min: 4 },
];

export const requirements = [
  { id: "length", label: "At least 8 characters", test: (pw) => pw.length >= 8 },
  { id: "uppercase", label: "Contains a capital letter", test: (pw) => /[A-Z]/.test(pw) },
  { id: "number", label: "Contains a number", test: (pw) => /[0-9]/.test(pw) },
  { id: "special", label: "Contains a special character", test: (pw) => /[^A-Za-z0-9]/.test(pw) },
];

export const getStrength = (password) => {
  
  if (!password) return 0;
  return requirements.reduce((score,req) => (req.test(password) ? score + 1 : score) ,0)
};

const PasswordStrengthBar = ({ password }) => {
  const strength = getStrength(password);
  if (!password) return null;

  const level = levels[strength - 1] || levels[0];

  return (
    <div className="mt-1.5">
      <div className="flex gap-1 mb-1">
        {levels.map((l, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-all duration-300 ${
              i < strength ? l.color : "bg-border"
            }`}
          />
        ))}
      </div>
      <p className="text-xs text-text-muted">
        Password strength:{" "}
        <span className="font-medium text-text-primary">{level.label}</span>
      </p>

      <ul className="mt-2 space-y-1">
        {requirements.map((req) => {
          const isMet = req.test(password);
          return (
            <li
              key={req.id}
              className={`flex items-center gap-2 text-xs transition-colors duration-200 ${
                isMet
                  ? "text-text-muted line-through opacity-75"
                  : "text-text-primary"
              }`}
            >
              <input
                type="checkbox"
                checked={isMet}
                readOnly
                className="h-3.5 w-3.5 rounded border-border accent-text-muted pointer-events-none"
              />
              <span>{req.label}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
};

export default PasswordStrengthBar;
