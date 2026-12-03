import api from "./api";

// ===============================
// Login
// POST /api/auth/login
// ===============================

export const login = async (identifier, password) => {
  const res = await api.post("/auth/login", {
    email: identifier.trim(),
    password,
  });

  // Save token automatically after successful login
  if (res.data.success && res.data.token) {
    localStorage.setItem("sync_token", res.data.token);
  }

  return res.data;
};

// ===============================
// Forgot Password
// POST /api/auth/forgot-password
// ===============================

export const forgotPassword = async (email) => {
  const res = await api.post("/auth/forgot-password", {
    email: email.trim(),
  });

  return res.data;
};

// ===============================
// Reset Password
// POST /api/auth/reset-password
// ===============================

export const resetPassword = async (email, otp, password) => {
  const res = await api.post("/auth/reset-password", {
    email: email.trim(),
    otp,
    password,
  });

  return res.data;
};

// ===============================
// Resend OTP
// POST /api/auth/resend-otp
// ===============================

export const resendOtp = async (email) => {
  const res = await api.post("/auth/resend-otp", {
    email: email.trim(),
  });

  return res.data;
};

// ===============================
// Get Profile (current logged-in user)
// GET /api/auth/me
// Requires the JWT token — the axios interceptor in api.js already
// attaches it automatically as a Bearer header.
// ===============================

export const getProfile = async () => {
  const res = await api.get("/auth/me");
  return res.data;
};

// ===============================
// Logout
// ===============================

export const logout = () => {
  localStorage.removeItem("sync_token");
};