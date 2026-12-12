import { requirements } from "../../components/ui/passwordRequirements";

export const PASSWORD_ERROR_MESSAGE =
  "Password must be 8-64 characters and include an uppercase letter, a number, and a special character.";

export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());

export const isValidName = (name) =>
  name.trim().length >= 2 && /^[a-zA-Z\s]+$/.test(name.trim());

export const isValidPhone = (phone) => /^\d{10}$/.test(phone);

export const isValidNewPassword = (password) =>
  password.length <= 64 && requirements.every((requirement) => requirement.test(password));
