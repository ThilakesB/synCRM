import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import "../../styles/theme.css";
import "../../styles/login.css";
import AuthVisual from "../../components/AuthVisual";
import { Grid2x2, Mail } from "lucide-react";
import { forgotPassword } from "../../api/auth";

/* ---------------------------------------------------------
   Sync — Forgot Password
   Same layout as before. handleSubmit now calls the real
   /api/auth/forgot-password endpoint, which generates a 6-digit
   OTP and emails it via Nodemailer, then hands off to
   /reset-password with the email so that page can show it and
   the OTP boxes there.
--------------------------------------------------------- */

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!emailValid) return;
    setError("");
    setSending(true);
    try {
      const res = await forgotPassword(email);
      if (res.success) {
        navigate("/reset-password", { state: { email } });
      } else {
        setError(res.message || "Something went wrong. Please try again.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Could not send the code. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="lg-page">
      <div className="lg-card">
        <AuthVisual
          activeDot={1}
          title="Let's get you back in"
          text="We'll send a one-time code to verify it's really you before resetting anything."
        />

        <div className="lg-form-side">
          <div className="lg-form-inner">
            <Link to="/" className="lg-form-mobile-brand">
              <span className="lg-form-mobile-brand-mark"><Grid2x2 /></span>
              <span className="lg-form-mobile-brand-name">Sync</span>
            </Link>

            <h1 className="lg-title">Forgot password?</h1>
            <p className="lg-subtitle">
              Enter the email on your account and we'll send you a 6-digit code to reset your password.
            </p>

            {error && <p className="lg-field-error" style={{ marginBottom: 12 }}>{error}</p>}

            <form className="lg-fields" onSubmit={handleSubmit}>
              <label className="lg-field">
                <span className="lg-field-label">Email</span>
                <div className="lg-field-wrap">
                  <Mail className="lg-field-icon" />
                  <input
                    className="lg-input"
                    style={{ paddingRight: 16 }}
                    type="email"
                    placeholder="jane.doe@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoFocus
                  />
                </div>
              </label>

              <button type="submit" className="lg-submit" disabled={!emailValid || sending}>
                {sending ? "Sending code…" : "Send code"}
              </button>
            </form>

            <p className="lg-footer-text">
              Remember your password? <Link to="/login">Log in</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}