import { createContext, useContext, useState } from "react";
import { login as loginRequest, register as registerRequest } from "../services/authService";

const AuthContext = createContext(null);
const STORAGE_KEY = "fittrack-user";

function readSavedUser() {
  try {
    return JSON.parse(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUserState] = useState(readSavedUser);

  function setUser(next) {
    setUserState(next);
    try {
      if (next) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      else sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage failures in restricted contexts
    }
  }

  async function login(credentials) {
    const loggedInUser = await loginRequest(credentials);
    setUser(loggedInUser);
    return loggedInUser;
  }

  async function register(payload, { autoLogin = true } = {}) {
    const createdUser = await registerRequest(payload);
    if (autoLogin) {
      setUser(createdUser);
    }
    return createdUser;
  }

  function logout() {
    setUser(null);
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return ctx;
}
