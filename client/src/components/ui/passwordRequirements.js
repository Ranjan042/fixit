export const requirements = [
  { id: "length", label: "At least 8 characters", test: (password) => password.length >= 8 },
  { id: "uppercase", label: "Contains a capital letter", test: (password) => /[A-Z]/.test(password) },
  { id: "number", label: "Contains a number", test: (password) => /[0-9]/.test(password) },
  { id: "special", label: "Contains a special character", test: (password) => /[^A-Za-z0-9]/.test(password) },
];
