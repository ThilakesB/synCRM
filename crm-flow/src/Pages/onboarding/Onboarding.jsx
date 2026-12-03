import React, { useState, useMemo, useRef } from "react";
import { Link } from "react-router-dom";
import "../../styles/theme.css";
import "../../styles/onboarding.css";
import {
  User,
  Mail,
  Phone,
  Building2,
  Users,
  GitBranch,
  MapPin,
  Hash,
  Globe,
  Factory,
  FileText,
  Image as ImageIcon,
  Plus,
  Trash2,
  ChevronRight,
  ChevronLeft,
  Check,
  Grid2x2,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
} from "lucide-react";
import { submitOnboarding, checkDomainAvailability } from "../../api/onboarding";

/* ---------------------------------------------------------
   Sync — Onboarding
   Same layout/styling as before. Only change: the final submit
   now calls the backend (POST /api/onboarding/register) instead
   of just flipping local state, and the Domain ID field does a
   live availability check against the backend.
--------------------------------------------------------- */

const ORG_SIZES = [
  "1–10 employees",
  "11–50 employees",
  "51–200 employees",
  "201–500 employees",
  "500+ employees",
];

const emptyBranch = () => ({
  id: Math.random().toString(36).slice(2),
  name: "",
  location: "",
  contact: "",
});

function Field({ icon: Icon, label, required, children }) {
  return (
    <label className="ob-field">
      <span className="ob-field-label">
        {label}
        {required && <span className="ob-field-required">*</span>}
      </span>
      <div className="ob-field-input-wrap">
        {Icon && <Icon className="ob-field-icon" />}
        {children}
      </div>
    </label>
  );
}

export default function Onboarding() {
  const [branchType, setBranchType] = useState(""); // 'single' | 'multiple'
  const [showMoreCompany, setShowMoreCompany] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [logoName, setLogoName] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [domainStatus, setDomainStatus] = useState(""); // "", "checking", "available", "taken"
  const domainCheckTimer = useRef(null);

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    domainId: "",
    password: "",
    confirmPassword: "",
    companyName: "",
    orgSize: "",
    website: "",
    industry: "",
    address: "",
    gst: "",
    description: "",
  });
  const [branches, setBranches] = useState([emptyBranch()]);

  const steps = useMemo(
    () => ["personal", "company", "account", ...(branchType === "multiple" ? ["branches"] : []), "review"],
    [branchType]
  );
  const [stepIdx, setStepIdx] = useState(0);
  const step = steps[Math.min(stepIdx, steps.length - 1)];

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email);
  const phoneValid = form.phone.trim().length >= 7;

  const canNextPersonal = form.fullName.trim() && emailValid && phoneValid;
  const passwordsMatch = form.password.length >= 8 && form.password === form.confirmPassword;
  const canNextAccount = form.domainId.trim() && passwordsMatch && domainStatus !== "taken";
  const canNextCompany = form.companyName.trim() && form.orgSize && branchType;
  const canNextBranches = branches.every((b) => b.name.trim() && b.location.trim() && b.contact.trim());

  const canAdvance =
    step === "personal" ? canNextPersonal :
    step === "account" ? canNextAccount :
    step === "company" ? canNextCompany :
    step === "branches" ? canNextBranches :
    true;

  const goNext = () => setStepIdx((i) => Math.min(i + 1, steps.length - 1));
  const goBack = () => setStepIdx((i) => Math.max(i - 1, 0));

  const updateBranch = (id, key, value) =>
    setBranches((bs) => bs.map((b) => (b.id === id ? { ...b, [key]: value } : b)));
  const addBranch = () => setBranches((bs) => [...bs, emptyBranch()]);
  const removeBranch = (id) => setBranches((bs) => (bs.length > 1 ? bs.filter((b) => b.id !== id) : bs));

  const fileRef = useRef(null);

  const stepLabels = { personal: "Personal", account: "Account", company: "Company", branches: "Branches", review: "Review" };

  const SLIDE_COUNT = 3;
  const activeSlide = step === "account" ? 1 : step === "review" ? 2 : 0;

  // ---- domain ID input: clean it and debounce a live availability check ----
  const handleDomainChange = (e) => {
    const clean = e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, "");
    setForm((f) => ({ ...f, domainId: clean }));
    setDomainStatus(clean ? "checking" : "");

    if (domainCheckTimer.current) clearTimeout(domainCheckTimer.current);
    if (!clean) return;

    domainCheckTimer.current = setTimeout(async () => {
      try {
        const res = await checkDomainAvailability(clean);
        setDomainStatus(res.available ? "available" : "taken");
      } catch (err) {
        setDomainStatus(""); // fail silently, backend will re-validate on submit anyway
      }
    }, 500);
  };

  // ---- final submit: send everything to the backend ----
  const handleSubmit = async () => {
    setSubmitError("");
    setSubmitting(true);
    try {
      const res = await submitOnboarding({ form, branchType, branches });
      if (res.success) {
        localStorage.setItem("sync_token", res.token);
        setSubmitted(true);
      } else {
        setSubmitError(res.message || "Something went wrong. Please try again.");
      }
    } catch (err) {
      setSubmitError(err.response?.data?.message || "Could not reach the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="ob-success-screen">
        <div className="ob-success-card">
          <div className="ob-success-icon">
            <Check size={28} color="#ffffff" strokeWidth={3} />
          </div>
          <h2 className="ob-success-title">You're on the map</h2>
          <p className="ob-success-text">
            Thanks, {form.fullName.split(" ")[0] || "there"}. Our team will reach out to{" "}
            <strong>{form.email}</strong> to set up your sandbox.
          </p>
          <button
            className="ob-success-link"
            onClick={() => {
              setSubmitted(false);
              setStepIdx(0);
            }}
          >
            Start a new demo request
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="ob-page">
      <div className="ob-grid">
        {/* ---------------- LEFT: live document preview ---------------- */}
        <div className="ob-left">
          <div className="ob-left-dots" />
          <div className="ob-left-header">
            <Link to="/" className="ob-brand">
              <span className="ob-brand-mark">
                <Grid2x2 />
              </span>
              <span className="ob-brand-name">Sync</span>
            </Link>
            <h1 className="ob-heading">Your workspace, taking shape as you type.</h1>
            <p className="ob-subtext">
              This preview mirrors exactly what you enter — nothing here is a mockup, it's your real answers.
            </p>
          </div>

          <div className="ob-live">
            <div className="ob-slides">
              <div
                className="ob-slides-track"
                style={{ transform: `translateX(-${(activeSlide * 100) / SLIDE_COUNT}%)` }}
              >
                <div className="ob-slide">
                  <TenantList
                    form={form}
                    branchType={branchType}
                    branches={branches}
                    setBranchType={setBranchType}
                    addBranch={addBranch}
                  />
                </div>
                <div className="ob-slide">
                  <AccountPreview form={form} passwordsMatch={passwordsMatch} />
                </div>
                <div className="ob-slide">
                  <ReviewSummary form={form} branchType={branchType} branches={branches} />
                </div>
              </div>
            </div>

            <div className="ob-dots">
              {Array.from({ length: SLIDE_COUNT }).map((_, i) => (
                <span key={i} className={"ob-dot" + (i === activeSlide ? " is-active" : "")} />
              ))}
            </div>
          </div>
        </div>

        {/* ---------------- RIGHT: form (fills 100vh, only this column scrolls) ---------------- */}
        <div className="ob-right">
          <div className="ob-right-scroll">
            <Link to="/" className="ob-mobile-brand">
              <span className="ob-mobile-brand-mark">
                <Grid2x2 />
              </span>
              <span className="ob-mobile-brand-name">Sync</span>
            </Link>

            <div className="ob-step-meta">
              <span>Step {stepIdx + 1} of {steps.length}</span>
            </div>

            <div className="ob-progress-track">
              <div className="ob-progress-fill" style={{ width: `${((stepIdx + 1) / steps.length) * 100}%` }} />
            </div>

            <div key={step} className="ob-step-panel">
              {step === "personal" && (
                <div>
                  <h2 className="ob-step-title">Let's start with you</h2>
                  <p className="ob-step-desc">Get access to a personalized sandbox environment and explore Sync.</p>

                  <div className="ob-fields">
                    <Field icon={User} label="Full Name" required>
                      <input
                        className="ob-input has-icon"
                        placeholder="Jane Doe"
                        value={form.fullName}
                        onChange={set("fullName")}
                      />
                    </Field>
                    <Field icon={Mail} label="Work Email" required>
                      <input
                        type="email"
                        className="ob-input has-icon"
                        placeholder="jane.doe@company.com"
                        value={form.email}
                        onChange={set("email")}
                      />
                    </Field>
                    <Field icon={Phone} label="Phone Number" required>
                      <input
                        type="tel"
                        className="ob-input has-icon"
                        placeholder="+91 98765 43210"
                        value={form.phone}
                        onChange={set("phone")}
                      />
                    </Field>
                  </div>
                </div>
              )}

              {step === "company" && (
                <div>
                  <h2 className="ob-step-title">Tell us about your company</h2>
                  <p className="ob-step-desc">This helps us shape the sandbox around your actual setup.</p>

                  <div className="ob-fields">
                    <Field icon={Building2} label="Company Name" required>
                      <input
                        className="ob-input has-icon"
                        placeholder="Acme Technologies"
                        value={form.companyName}
                        onChange={set("companyName")}
                      />
                    </Field>

                    <label className="ob-field">
                      <span className="ob-field-label">
                        How large is your organization? <span className="ob-field-required">*</span>
                      </span>
                      <div className="ob-field-input-wrap">
                        <Users className="ob-field-icon" />
                        <select
                          className="ob-input has-icon"
                          value={form.orgSize}
                          onChange={set("orgSize")}
                        >
                          <option value="" disabled>Select size</option>
                          {ORG_SIZES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                        <ChevronRight className="ob-select-chevron" />
                      </div>
                    </label>

                    <div className="ob-field">
                      <span className="ob-field-label">
                        How many branches does your company have? <span className="ob-field-required">*</span>
                      </span>
                      <div className="ob-segment-grid">
                        {[
                          { key: "single", label: "Single Branch", icon: MapPin },
                          { key: "multiple", label: "Multiple Branches", icon: GitBranch },
                        ].map(({ key, label, icon: Icon }) => (
                          <button
                            type="button"
                            key={key}
                            onClick={() => setBranchType(key)}
                            className={"ob-segment" + (branchType === key ? " is-active" : "")}
                          >
                            <Icon className="ob-segment-icon" />
                            <span className="ob-segment-label">{label}</span>
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowMoreCompany((v) => !v)}
                      className={"ob-toggle-more" + (showMoreCompany ? " is-open" : "")}
                    >
                      <Plus />
                      {showMoreCompany ? "Hide optional details" : "Add optional company details"}
                    </button>

                    {showMoreCompany && (
                      <div className="ob-more-panel">
                        <Field icon={Globe} label="Company Website">
                          <input className="ob-input has-icon" placeholder="https://acme.com" value={form.website} onChange={set("website")} />
                        </Field>
                        <Field icon={Factory} label="Industry">
                          <input className="ob-input has-icon" placeholder="IT Services" value={form.industry} onChange={set("industry")} />
                        </Field>
                        <Field icon={MapPin} label="Company Address">
                          <input className="ob-input has-icon" placeholder="221B Anna Salai, Chennai" value={form.address} onChange={set("address")} />
                        </Field>
                        <Field icon={Hash} label="GST / VAT Number">
                          <input className="ob-input has-icon" placeholder="33AAAAA0000A1Z5" value={form.gst} onChange={set("gst")} />
                        </Field>

                        <label className="ob-field">
                          <span className="ob-field-label">Company Logo</span>
                          <button type="button" onClick={() => fileRef.current?.click()} className="ob-dropzone">
                            <ImageIcon />
                            {logoName || "Upload a logo (PNG, SVG)"}
                          </button>
                          <input
                            ref={fileRef}
                            type="file"
                            accept="image/*"
                            className="ob-input"
                            onChange={(e) => setLogoName(e.target.files?.[0]?.name || "")}
                          />
                        </label>

                        <label className="ob-field">
                          <span className="ob-field-label">Company Description</span>
                          <div className="ob-field-input-wrap">
                            <FileText className="ob-field-icon" style={{ top: 14, transform: "none" }} />
                            <textarea
                              rows={3}
                              className="ob-input has-icon"
                              placeholder="A short line about what your company does…"
                              value={form.description}
                              onChange={set("description")}
                            />
                          </div>
                        </label>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {step === "account" && (
                <div>
                  <h2 className="ob-step-title">Secure your account</h2>
                  <p className="ob-step-desc">Pick your workspace address and set a password to sign back in.</p>

                  <div className="ob-fields">
                    <Field icon={Globe} label="Domain ID" required>
                      <input
                        className="ob-input has-icon"
                        placeholder="acme"
                        value={form.domainId}
                        onChange={handleDomainChange}
                      />
                      <span className="ob-field-suffix">.sync.app</span>
                    </Field>
                    {domainStatus === "checking" && <p className="ob-field-hint">Checking availability…</p>}
                    {domainStatus === "available" && <p className="ob-field-hint">✅ Domain is available</p>}
                    {domainStatus === "taken" && <p className="ob-field-error">This domain is already taken.</p>}

                    <Field icon={Lock} label="Password" required>
                      <input
                        type={showPassword ? "text" : "password"}
                        className="ob-input has-icon has-suffix-btn"
                        placeholder="At least 8 characters"
                        value={form.password}
                        onChange={set("password")}
                      />
                      <button
                        type="button"
                        className="ob-field-toggle"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                      >
                        {showPassword ? <EyeOff /> : <Eye />}
                      </button>
                    </Field>

                    <Field icon={Lock} label="Re-enter Password" required>
                      <input
                        type={showPassword ? "text" : "password"}
                        className="ob-input has-icon"
                        placeholder="Re-enter your password"
                        value={form.confirmPassword}
                        onChange={set("confirmPassword")}
                      />
                    </Field>
                    {form.confirmPassword && !passwordsMatch && (
                      <p className="ob-field-error">
                        {form.password.length < 8 ? "Password must be at least 8 characters." : "Passwords do not match."}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {step === "branches" && (
                <div>
                  <h2 className="ob-step-title">Add your branches</h2>
                  <p className="ob-step-desc">We'll set up a workspace for each location you add.</p>

                  <div className="ob-branches">
                    {branches.map((b, i) => (
                      <div key={b.id} className="ob-branch-card">
                        <div className="ob-branch-head">
                          <span className="ob-branch-tag">Branch {i + 1}</span>
                          {branches.length > 1 && (
                            <button type="button" onClick={() => removeBranch(b.id)} className="ob-branch-remove">
                              <Trash2 /> Remove
                            </button>
                          )}
                        </div>
                        <div className="ob-branch-fields">
                          <Field icon={Building2} label="Branch Name" required>
                            <input
                              className="ob-input has-icon"
                              placeholder="Chennai HQ"
                              value={b.name}
                              onChange={(e) => updateBranch(b.id, "name", e.target.value)}
                            />
                          </Field>
                          <Field icon={MapPin} label="Branch Location" required>
                            <input
                              className="ob-input has-icon"
                              placeholder="Guindy, Chennai"
                              value={b.location}
                              onChange={(e) => updateBranch(b.id, "location", e.target.value)}
                            />
                          </Field>
                          <Field icon={Phone} label="Branch Contact Number" required>
                            <input
                              className="ob-input has-icon"
                              placeholder="+91 44 4000 0000"
                              value={b.contact}
                              onChange={(e) => updateBranch(b.id, "contact", e.target.value)}
                            />
                          </Field>
                        </div>
                      </div>
                    ))}

                    <button type="button" onClick={addBranch} className="ob-add-branch">
                      <Plus /> Add another branch
                    </button>
                  </div>
                </div>
              )}

              {step === "review" && (
                <div>
                  <h2 className="ob-step-title">Review &amp; submit</h2>
                  <p className="ob-step-desc">Take a quick look before we set up your sandbox.</p>

                  {submitError && <p className="ob-field-error" style={{ marginBottom: 12 }}>{submitError}</p>}

                  <div className="ob-review-list">
                    <ReviewBlock title="Personal">
                      <ReviewRow label="Name" value={form.fullName} />
                      <ReviewRow label="Email" value={form.email} />
                      <ReviewRow label="Phone" value={form.phone} />
                    </ReviewBlock>
                    <ReviewBlock title="Company">
                      <ReviewRow label="Company" value={form.companyName} />
                      <ReviewRow label="Size" value={form.orgSize} />
                      <ReviewRow label="Branches" value={branchType === "multiple" ? `Multiple (${branches.length})` : "Single branch"} />
                      {form.website && <ReviewRow label="Website" value={form.website} />}
                      {form.industry && <ReviewRow label="Industry" value={form.industry} />}
                    </ReviewBlock>
                    <ReviewBlock title="Account">
                      <ReviewRow label="Domain" value={form.domainId ? `${form.domainId}.sync.app` : ""} />
                      <ReviewRow label="Password" value={passwordsMatch ? "Set" : ""} />
                    </ReviewBlock>
                    {branchType === "multiple" && (
                      <ReviewBlock title="Branches">
                        {branches.map((b, i) => (
                          <ReviewRow key={b.id} label={b.name || `Branch ${i + 1}`} value={`${b.location} · ${b.contact}`} />
                        ))}
                      </ReviewBlock>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="ob-footer">
            {stepIdx > 0 ? (
              <button type="button" onClick={goBack} className="ob-btn ob-btn-back" disabled={submitting}>
                <ChevronLeft /> Back
              </button>
            ) : <span />}

            {step === "review" ? (
              <button type="button" onClick={handleSubmit} className="ob-btn ob-btn-primary" disabled={submitting}>
                {submitting ? "Submitting…" : "Submit"} <Check />
              </button>
            ) : (
              <button type="button" disabled={!canAdvance} onClick={goNext} className="ob-btn ob-btn-primary">
                Continue <ChevronRight />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewBlock({ title, children }) {
  return (
    <div className="ob-review-block">
      <span className="ob-review-title">{title}</span>
      <div className="ob-review-rows">{children}</div>
    </div>
  );
}
function ReviewRow({ label, value }) {
  if (!value) return null;
  return (
    <div className="ob-review-row">
      <span className="ob-review-label">{label}</span>
      <span className="ob-review-value">{value}</span>
    </div>
  );
}

const initialsOf = (name) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

function TenantList({ form, branchType, branches, setBranchType, addBranch }) {
  const orgReady = Boolean(form.companyName && form.orgSize);
  const visibleBranches = branchType === "multiple" ? branches : [];
  const total = 1 + visibleBranches.length;

  const handleAddBranch = () => {
    if (branchType !== "multiple") setBranchType("multiple");
    addBranch();
  };

  const stackNames = [form.companyName || "New workspace", ...visibleBranches.map((b, i) => b.name || `Branch ${i + 1}`)];
  const stackShown = stackNames.slice(0, 4);
  const stackOverflow = Math.max(0, stackNames.length - 4);

  return (
    <div className="ob-list-card">
      <div className="ob-list-head">
        <span className="ob-list-title">Workspace &amp; branches ({total})</span>
      </div>

      <div className="ob-tenant-visual">
        <div className="ob-avatar-stack">
          {stackShown.map((name, i) => (
            <span key={i} className="ob-stack-avatar">{initialsOf(name)}</span>
          ))}
          {stackOverflow > 0 && <span className="ob-stack-avatar ob-stack-more">+{stackOverflow}</span>}
        </div>
        <div className="ob-tenant-visual-text">
          <span className="ob-tenant-visual-title">
            {branchType === "multiple" ? "Multi-tenant sandbox" : "Single-tenant sandbox"}
          </span>
          <span className="ob-tenant-visual-sub">
            {branchType === "multiple"
              ? `${total} tenants sharing this workspace`
              : "One workspace, one tenant"}
          </span>
        </div>
      </div>

      <div className="ob-list-rows">
        <div className="ob-list-row">
          <span className="ob-list-avatar">{form.companyName ? initialsOf(form.companyName) : "?"}</span>
          <div className="ob-list-main">
            <span className="ob-list-name">{form.companyName || "New workspace"}</span>
            <span className="ob-list-sub">{form.website || form.industry || "Setting up organization"}</span>
          </div>
          <div className="ob-list-meta">
            <span className="ob-list-meta-top">{form.orgSize || "Org size pending"}</span>
            <span className="ob-list-badge">{orgReady ? "ACTIVE" : "PENDING"}</span>
          </div>
        </div>

        {visibleBranches.map((b, i) => {
          const branchReady = Boolean(b.name && b.location && b.contact);
          return (
            <div key={b.id} className="ob-list-row">
              <span className="ob-list-avatar">{b.name ? initialsOf(b.name) : i + 1}</span>
              <div className="ob-list-main">
                <span className="ob-list-name">{b.name || `Branch ${i + 1}`}</span>
                <span className="ob-list-sub">{b.location || "Location pending"}</span>
              </div>
              <div className="ob-list-meta">
                <span className="ob-list-meta-top">{b.contact || "Branch"}</span>
                <span className="ob-list-badge">{branchReady ? "ACTIVE" : "PENDING"}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AccountPreview({ form, passwordsMatch }) {
  return (
    <div className="ob-list-card">
      <div className="ob-list-head">
        <span className="ob-list-title">Account &amp; security</span>
      </div>

      <div className="ob-security-visual">
        <span className="ob-security-ring">
          <span className={"ob-security-ring-pulse" + (passwordsMatch ? " is-locked" : "")} />
          <ShieldCheck className="ob-security-icon" />
        </span>
        <span className="ob-security-caption">
          {passwordsMatch ? "End-to-end encrypted" : "Encrypting your credentials…"}
        </span>
      </div>

      <div className="ob-list-rows">
        <div className="ob-list-row">
          <span className="ob-list-avatar"><Globe size={16} /></span>
          <div className="ob-list-main">
            <span className="ob-list-name">{form.domainId ? `${form.domainId}.sync.app` : "your-domain.sync.app"}</span>
            <span className="ob-list-sub">Workspace address</span>
          </div>
          <div className="ob-list-meta">
            <span className="ob-list-badge">{form.domainId ? "SET" : "PENDING"}</span>
          </div>
        </div>

        <div className="ob-list-row">
          <span className="ob-list-avatar"><Lock size={16} /></span>
          <div className="ob-list-main">
            <span className="ob-list-name">Password</span>
            <span className="ob-list-sub">
              {passwordsMatch ? "Confirmed" : form.password ? "Re-enter to confirm" : "Not set yet"}
            </span>
          </div>
          <div className="ob-list-meta">
            <span className="ob-list-badge">{passwordsMatch ? "SET" : "PENDING"}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function ReviewSummary({ form, branchType, branches }) {
  const rows = [
    { label: "Full name", value: form.fullName },
    { label: "Email", value: form.email },
    { label: "Phone", value: form.phone },
    { label: "Domain", value: form.domainId ? `${form.domainId}.sync.app` : "" },
    { label: "Company", value: form.companyName },
    { label: "Org size", value: form.orgSize },
    {
      label: "Branches",
      value: branchType === "multiple" ? `Multiple (${branches.length})` : branchType === "single" ? "Single branch" : "",
    },
  ].filter((r) => r.value);

  if (branchType === "multiple") {
    branches.forEach((b, i) => {
      if (b.name || b.location) {
        rows.push({ label: `Branch ${i + 1}`, value: [b.name, b.location].filter(Boolean).join(" · ") });
      }
    });
  }

  return (
    <div className="ob-list-card">
      <div className="ob-list-head">
        <span className="ob-list-title">Ready to submit</span>
        <span className="ob-list-badge">ALL SET</span>
      </div>

      <div className="ob-summary-rows">
        {rows.map((r) => (
          <div key={r.label} className="ob-summary-row">
            <span className="ob-summary-label">{r.label}</span>
            <span className="ob-summary-value">{r.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
}