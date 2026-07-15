// Auth domain data: validation rules and copy for the login/signup forms.
// Mirrors the pattern in views/profile/model.js -- plain data + pure
// validation functions, no React, no side effects.

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateEmail(email) {
  if (!email) return "Email address is required.";
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
  return null;
}

export function validatePassword(password) {
  if (!password) return "Password is required.";
  if (password.length < 6) return "Password must be at least 6 characters.";
  return null;
}

export function validateName(name) {
  if (!name || !name.trim()) return "Full name is required.";
  return null;
}

export function validatePasswordConfirmation(password, confirmation) {
  if (!confirmation) return "Please confirm your password.";
  if (password !== confirmation) return "Passwords do not match.";
  return null;
}

export function validateGender(gender) {
  if (!gender) return "Gender is required.";
  if (!['male', 'female', 'other'].includes(gender)) return "Invalid gender selection.";
  return null;
}

export function validatePhone(phone) {
  if (phone && !/^\+[1-9]\d{6,14}$/.test(phone.replace(/[\s\-().]/g, ''))) return "Enter a valid international phone number.";
  return null;
}
