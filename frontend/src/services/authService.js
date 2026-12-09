import { apiFetch } from "./api";

export function login({ email, password, role }) {
  return apiFetch("/auth/login", {
    method: "POST",
    body: JSON.stringify({ email, password, role }),
  });
}

export function checkEmail(email) {
  return apiFetch("/auth/check-email", {
    method: "POST",
    body: JSON.stringify({ email }),
  });
}

export function register(payload) {
  return apiFetch("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}
