import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/theme.css";
import "../../styles/login.css";
import AuthVisual from "../../components/AuthVisual";
import { Grid2x2, Mail, Lock, Eye, EyeOff } from "lucide-react";
import { login } from "../../api/auth";

/* ---------------------------------------------------------
   Sync — Login
   Same layout as before. handleSubmit now calls the real
   /api/auth/login endpoint instead of navigating straight
   through, and shows a real error if credentials are wrong.
--------------------------------------------------------- */

export default function Login() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ identifier: "", password: "", remember: false });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const set = (key) => (e) =>
    setForm((f) => ({ ...f, [key]: e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await login(form.identifier, form.password);
      if (res.success) {
        localStorage.setItem("sync_token", res.token);
        navigate("/dashboard");
      } else {
        setError(res.message || "Login failed. Please try again.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid email or password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="lg-page">
      <div className="lg-card">
        {/* ---------------- LEFT: connected-nodes visual ---------------- */}
        <AuthVisual
          activeDot={0}
          title="Sign in to your connected sandbox"
          text="Every branch, domain, and integration you set up stays synced the moment you log back in."
        />

        {/* ---------------- RIGHT: form ---------------- */}
        <div className="lg-form-side">
          <div className="lg-form-inner">
            <Link to="/" className="lg-form-mobile-brand">
              <span className="lg-form-mobile-brand-mark"><Grid2x2 /></span>
              <span className="lg-form-mobile-brand-name">Sync</span>
            </Link>

            <h1 className="lg-title">Log in</h1>
            <p className="lg-subtitle">Sign in to continue to your Sync sandbox.</p>

            {error && <p className="lg-field-error" style={{ marginBottom: 12 }}>{error}</p>}

            <form className="lg-fields" onSubmit={handleSubmit}>
              <label className="lg-field">
                <span className="lg-field-label">Username or Email</span>
                <div className="lg-field-wrap">
                  <Mail className="lg-field-icon" />
                  <input
                    className="lg-input"
                    style={{ paddingRight: 16 }}
                    type="text"
                    placeholder="jane.doe@company.com"
                    value={form.identifier}
                    onChange={set("identifier")}
                  />
                </div>
              </label>

              <label className="lg-field">
                <span className="lg-field-label">Password</span>
                <div className="lg-field-wrap">
                  <Lock className="lg-field-icon" />
                  <input
                    className="lg-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={form.password}
                    onChange={set("password")}
                  />
                  <button
                    type="button"
                    className="lg-field-toggle"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff /> : <Eye />}
                  </button>
                </div>
              </label>

              <div className="lg-row-between">
                <label className="lg-remember">
                  <input type="checkbox" checked={form.remember} onChange={set("remember")} />
                  Remember me
                </label>
                <Link to="/forgot-password" className="lg-forgot">Forgot password?</Link>
              </div>

              <button type="submit" className="lg-submit" disabled={submitting}>
                {submitting ? "Logging in…" : "Log in"}
              </button>
            </form>

            <div className="lg-divider"><span>or continue with</span></div>

            <div className="lg-oauth-group">
              <button type="button" className="lg-oauth-btn">
                <MicrosoftLogo />
                <span>Microsoft</span>
              </button>
              <button type="button" className="lg-oauth-btn">
                <GoogleLogo />
                <span>Google</span>
              </button>
            </div>

            <p className="lg-footer-text">
              Don't have an account? <Link to="/onboarding">Get started</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MicrosoftLogo() {
  return (
    <svg viewBox="0 0 21 21" aria-hidden="true">
      <rect x="1" y="1" width="9" height="9" fill="#F25022" />
      <rect x="11" y="1" width="9" height="9" fill="#7FBA00" />
      <rect x="1" y="11" width="9" height="9" fill="#00A4EF" />
      <rect x="11" y="11" width="9" height="9" fill="#FFB900" />
    </svg>
  );
}

function GoogleLogo() {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true">
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.9 32.7 29.4 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.5 29.6 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.7-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.6 16 19 13 24 13c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.6 6.5 29.6 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 10-2 13.6-5.2l-6.3-5.3C29.4 35.9 26.8 37 24 37c-5.3 0-9.8-3.3-11.4-8l-6.6 5.1C9.6 39.6 16.3 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1 3-3.1 5.5-5.9 7l6.3 5.3C39.8 37 44 31 44 24c0-1.3-.1-2.7-.4-3.5z" />
    </svg>
  );
}