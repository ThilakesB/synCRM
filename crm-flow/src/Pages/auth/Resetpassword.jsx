import React, { useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import "../../styles/theme.css";
import "../../styles/login.css";
import AuthVisual from "../../components/AuthVisual";
import { Grid2x2, Lock, Eye, EyeOff, Check } from "lucide-react";
import { resetPassword, resendOtp } from "../../api/auth";

/* ---------------------------------------------------------
   Sync — Reset Password
   Same layout as before. handleSubmit now calls the real
   /api/auth/reset-password endpoint (verifies the OTP that was
   emailed via Nodemailer, then sets the new password), and
   "Resend code" calls /api/auth/resend-otp for a fresh email.
--------------------------------------------------------- */

const OTP_LENGTH = 6;

export default function ResetPassword() {
  const navigate = useNavigate();
  const location = useLocation();
  const email = location.state?.email || "";

  const [otp, setOtp] = useState(Array(OTP_LENGTH).fill(""));
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);
  const [done, setDone] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const otpRefs = useRef([]);

  const otpComplete = otp.every((d) => d !== "");
  const passwordsMatch = password.length >= 8 && password === confirmPassword;
  const canSubmit = otpComplete && passwordsMatch && email;

  const handleOtpChange = (i, value) => {
    const digit = value.replace(/[^0-9]/g, "").slice(-1);
    setOtp((prev) => {
      const next = [...prev];
      next[i] = digit;
      return next;
    });
    if (digit && i < OTP_LENGTH - 1) otpRefs.current[i + 1]?.focus();
  };

  const handleOtpKeyDown = (i, e) => {
    if (e.key === "Backspace" && !otp[i] && i > 0) otpRefs.current[i - 1]?.focus();
  };

  const handleOtpPaste = (e) => {
    const pasted = e.clipboardData.getData("text").replace(/[^0-9]/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    e.preventDefault();
    setOtp((prev) => {
      const next = [...prev];
      pasted.split("").forEach((d, i) => { next[i] = d; });
      return next;
    });
    otpRefs.current[Math.min(pasted.length, OTP_LENGTH - 1)]?.focus();
  };

  const handleResend = async () => {
    if (resendCooldown > 0 || !email) return;
    setError("");
    try {
      await resendOtp(email);
    } catch (err) {
      setError(err.response?.data?.message || "Could not resend the code.");
      return;
    }
    setResendCooldown(30);
    const timer = setInterval(() => {
      setResendCooldown((s) => {
        if (s <= 1) { clearInterval(timer); return 0; }
        return s - 1;
      });
    }, 1000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setError("");
    setSubmitting(true);
    try {
      const res = await resetPassword(email, otp.join(""), password);
      if (res.success) {
        setDone(true);
      } else {
        setError(res.message || "Could not reset your password.");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Invalid or expired code.");
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <div className="lg-page">
        <div className="lg-card">
          <AuthVisual
            activeDot={2}
            title="You're all set"
            text="Your password has been updated. Use it the next time you sign in."
          />
          <div className="lg-form-side">
            <div className="lg-form-inner">
              <div className="lg-success-card">
                <div className="lg-success-icon">
                  <Check size={26} color="#ffffff" strokeWidth={3} />
                </div>
                <h1 className="lg-success-title">Password reset</h1>
                <p className="lg-success-text">
                  Your password has been changed successfully. You can now log in with your new password.
                </p>
                <Link to="/login" className="lg-submit" style={{ marginTop: 24, textAlign: "center", textDecoration: "none", display: "block" }}>
                  Back to log in
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="lg-page">
      <div className="lg-card">
        <AuthVisual
          activeDot={2}
          title="Almost there"
          text="Enter the code we sent you and pick a new password — both happen right here on one screen."
        />

        <div className="lg-form-side">
          <div className="lg-form-inner">
            <Link to="/" className="lg-form-mobile-brand">
              <span className="lg-form-mobile-brand-mark"><Grid2x2 /></span>
              <span className="lg-form-mobile-brand-name">Sync</span>
            </Link>

            <h1 className="lg-title">Reset your password</h1>
            <p className="lg-subtitle">
              Enter the 6-digit code sent to {email ? <strong>{email}</strong> : "your email"} and choose a new password.
            </p>

            {error && <p className="lg-field-error" style={{ marginBottom: 12 }}>{error}</p>}

            <form className="lg-fields" onSubmit={handleSubmit}>
              <div className="lg-field">
                <span className="lg-field-label">Verification code</span>
                <div className="lg-otp-group" onPaste={handleOtpPaste}>
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (otpRefs.current[i] = el)}
                      className="lg-otp-box"
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      autoFocus={i === 0}
                    />
                  ))}
                </div>
              </div>

              <p className="lg-resend">
                Didn't get a code?{" "}
                <button type="button" onClick={handleResend} disabled={resendCooldown > 0}>
                  {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
                </button>
              </p>

              <label className="lg-field">
                <span className="lg-field-label">New Password</span>
                <div className="lg-field-wrap">
                  <Lock className="lg-field-icon" />
                  <input
                    className="lg-input"
                    type={showPassword ? "text" : "password"}
                    placeholder="At least 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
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

              <label className="lg-field">
                <span className="lg-field-label">Confirm New Password</span>
                <div className="lg-field-wrap">
                  <Lock className="lg-field-icon" />
                  <input
                    className="lg-input"
                    style={{ paddingRight: 16 }}
                    type={showPassword ? "text" : "password"}
                    placeholder="Re-enter your new password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
              </label>
              {confirmPassword && !passwordsMatch && (
                <p className="lg-field-error">
                  {password.length < 8 ? "Password must be at least 8 characters." : "Passwords do not match."}
                </p>
              )}

              <button type="submit" className="lg-submit" disabled={!canSubmit || submitting}>
                {submitting ? "Resetting…" : "Reset password"}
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