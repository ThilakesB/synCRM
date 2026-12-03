import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../styles/theme.css";
import "../../styles/profile.css";
import {
  User,
  Mail,
  Phone,
  ShieldCheck,
  Building2,
  Globe,
  CalendarDays,
  LogOut,
  ArrowLeft,
} from "lucide-react";
import { getProfile, logout } from "../../api/auth";

/* ---------------------------------------------------------
   Sync — Profile
   Same card / field visual language as the Onboarding page
   (see onboarding.css: ob-field, ob-review-block, ob-badge…).
   Reads the JWT stored at login (sync_token) and fetches the
   current user's details from GET /api/auth/me.
--------------------------------------------------------- */

const initialsOf = (name) => {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 1).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

function ProfileRow({ icon: Icon, label, value }) {
  return (
    <div className="pf-row">
      <span className="pf-row-icon">
        <Icon />
      </span>
      <div className="pf-row-main">
        <span className="pf-row-label">{label}</span>
        <span className={"pf-row-value" + (!value ? " is-empty" : "")}>
          {value || "Not set"}
        </span>
      </div>
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="pf-section">
      <div className="pf-section-head">
        <span className="pf-section-title">{title}</span>
      </div>
      <div className="pf-section-body">{children}</div>
    </div>
  );
}

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("sync_token");
    if (!token) {
      navigate("/login");
      return;
    }

    (async () => {
      try {
        const res = await getProfile();
        if (res.success) {
          setUser(res.user);
        } else {
          setError(res.message || "Could not load profile.");
        }
      } catch (err) {
        // 401/403 usually means the token expired or is invalid
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout();
          navigate("/login");
          return;
        }
        setError(err.response?.data?.message || "Could not load profile.");
      } finally {
        setLoading(false);
      }
    })();
  }, [navigate]);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  if (loading) {
    return <div className="pf-state-screen">Loading profile…</div>;
  }

  if (error) {
    return <div className="pf-state-screen pf-state-error">{error}</div>;
  }

  if (!user) return null;

  const createdAtDisplay = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString(undefined, {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "";

  return (
    <div className="pf-page">
      <div className="pf-container">
        <button
          type="button"
          className="pf-btn"
          style={{ marginBottom: 20 }}
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} /> Back
        </button>

        {/* ---------------- Hero card ---------------- */}
        <div className="pf-hero">
          <span className="pf-hero-avatar">{initialsOf(user.fullName)}</span>
          <div className="pf-hero-info">
            <span className="pf-hero-name">{user.fullName || "—"}</span>
            <span className="pf-hero-email">{user.email}</span>
            {user.role && <span className="pf-hero-badge">{user.role}</span>}
          </div>
        </div>

        {/* ---------------- Personal details ---------------- */}
        <Section title="Personal">
          <ProfileRow icon={User} label="Full Name" value={user.fullName} />
          <ProfileRow icon={Mail} label="Email" value={user.email} />
          <ProfileRow icon={Phone} label="Phone" value={user.phone} />
        </Section>

        {/* ---------------- Account details ---------------- */}
        <Section title="Account">
          <ProfileRow icon={ShieldCheck} label="Role" value={user.role} />
          <ProfileRow
            icon={CalendarDays}
            label="Account Created"
            value={createdAtDisplay}
          />
        </Section>

        {/* ---------------- Organization details ---------------- */}
        <Section title="Organization">
          <ProfileRow
            icon={Building2}
            label="Company Name"
            value={user.organization?.companyName}
          />
          <ProfileRow
            icon={Globe}
            label="Workspace Domain"
            value={
              user.organization?.domainId
                ? `${user.organization.domainId}.sync.app`
                : ""
            }
          />
        </Section>

        <div className="pf-actions">
          <button type="button" className="pf-btn pf-btn-danger" onClick={handleLogout}>
            <LogOut size={16} /> Log out
          </button>
        </div>
      </div>
    </div>
  );
}