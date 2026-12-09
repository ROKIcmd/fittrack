export const PASSWORD_MIN_LENGTH = 8;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(value) {
  const email = value.trim();
  if (!email) return "Please enter your email address.";
  if (!EMAIL_PATTERN.test(email)) return "Enter a valid email, like name@example.com.";
  return "";
}

export function validatePassword(value) {
  if (!value) return "Please enter a password.";
  if (value.length < PASSWORD_MIN_LENGTH) {
    return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  }
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    return "Include at least one letter and one number.";
  }
  return "";
}

export function validateConfirmPassword(value, password) {
  if (!value) return "Please verify your password.";
  if (value !== password) return "Passwords don't match.";
  return "";
}

export function validateFullName(value) {
  const name = value.trim();
  if (!name) return "Please enter your full name.";
  if (name.length < 2) return "That name looks too short.";
  return "";
}

export function getAge(dateString, today = new Date()) {
  if (!dateString) return "";
  const [year, month, day] = dateString.split("-").map(Number);
  if (!year || !month || !day) return "";
  let age = today.getFullYear() - year;
  const currentMonth = today.getMonth() + 1;
  const hadBirthday = currentMonth > month || (currentMonth === month && today.getDate() >= day);
  if (!hadBirthday) age -= 1;
  return age;
}

export function validateBirthDate(value, today = new Date()) {
  if (!value) return "Please choose your date of birth.";
  const age = getAge(value, today);
  if (age === "") return "Enter a valid date.";
  if (age < 0) return "Date of birth can't be in the future.";
  if (age > 120) return "Please check the year of birth.";
  return "";
}

export function validateRequiredChoice(value, message = "Please choose an option.") {
  return value ? "" : message;
}

export function validateRequiredText(value, message = "This field is required.") {
  return value.trim() ? "" : message;
}

export function validateWeightKg(value) {
  if (value === "") return "";
  const kg = Number(value);
  if (!Number.isFinite(kg) || kg < 20 || kg > 400) return "Enter a weight between 20 and 400 kg.";
  return "";
}

export function validateHeightM(value) {
  if (value === "") return "";
  const metres = Number(value);
  if (!Number.isFinite(metres) || metres < 0.5 || metres > 2.5) {
    return "Enter your height in metres, like 1.75.";
  }
  return "";
}

const STRENGTH_LABELS = ["Too weak", "Weak", "Fair", "Good", "Strong"];

export function getPasswordStrength(password) {
  if (!password) return { score: 0, label: "" };
  const checks = [
    password.length >= PASSWORD_MIN_LENGTH,
    /[a-z]/.test(password) && /[A-Z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password) || password.length >= 12,
  ];
  const score = checks.filter(Boolean).length;
  return { score, label: STRENGTH_LABELS[score] };
}

export function splitFullName(fullName = "") {
  const trimmed = fullName.trim();
  if (trimmed.includes(",")) {
    const [last, ...rest] = trimmed.split(",");
    return {
      firstName: rest.join(" ").trim() || "Member",
      lastName: last.trim() || "User",
    };
  }
  const parts = trimmed.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return { firstName: "Member", lastName: "User" };
  if (parts.length === 1) return { firstName: parts[0], lastName: "User" };
  return {
    firstName: parts.slice(0, -1).join(" "),
    lastName: parts[parts.length - 1],
  };
}
