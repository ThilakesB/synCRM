import React, { useEffect, useRef, useState } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import "../styles/theme.css";
import "../styles/dashboardlayout.css";
import {
  Grid2x2,
  LayoutDashboard,
  GitBranch,
  Users,
  ShieldCheck,
  Settings,
  Search,
  Bell,
  LogOut,
  Menu,
  X,
  PanelLeftClose,
  PanelLeftOpen,
  User as UserIcon,
  ChevronDown,
} from "lucide-react";
import { getProfile, logout } from "../api/auth";

const NAV_ITEMS = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard, end: true },
  { label: "Leads", to: "/leads", icon: GitBranch },
  { label: "Team", to: "/users", icon: Users },
  { label: "Security", to: "/dashboard/security", icon: ShieldCheck },
  { label: "Settings", to: "/settings", icon: Settings },
];

function getInitials(name) {
  if (!name) return "?";
  const parts = name.trim().split(/\s+/);
  const initials = parts.slice(0, 2).map((p) => p[0]?.toUpperCase() || "");
  return initials.join("") || "?";
}

export default function DashboardLayout() {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Desktop collapse/expand state — driven by the footer toggle button
  const [collapsed, setCollapsed] = useState(false);

  // Real logged-in user, fetched via the token (GET /api/auth/me)
  const [user, setUser] = useState(null);

  // Topbar avatar dropdown
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await getProfile();
        if (res.success) setUser(res.user);
      } catch (err) {
        // If the token is invalid/expired, kick back to login
        if (err.response?.status === 401 || err.response?.status === 403) {
          logout();
          navigate("/login");
        }
      }
    })();
  }, [navigate]);

  // Close dropdown when clicking outside it
  useEffect(() => {
    function handleClickOutside(e) {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const displayName = user?.fullName || "Loading…";
  const displayEmail = user?.email || "";
  const initials = getInitials(user?.fullName);

  return (
    <div className={`dash-shell ${collapsed ? "is-collapsed" : ""}`}>
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="dash-overlay" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* ---------------- SIDEBAR ---------------- */}
      <aside className={`dash-sidebar ${mobileMenuOpen ? "open" : ""} ${collapsed ? "collapsed" : ""}`}>
        <div className="dash-sidebar-inner">
          <div className="dash-sidebar-header">
            <Link to="/" className="dash-brand">
              <span className="dash-brand-mark">
                <Grid2x2 />
              </span>
              <span className="dash-brand-name">Sync</span>
            </Link>

            {/* Mobile close */}
            <button
              className="dash-mobile-close"
              onClick={() => setMobileMenuOpen(false)}
            >
              <X />
            </button>
          </div>

          <nav className="dash-nav">
            <span className="dash-nav-section-label">Workspace</span>
            {NAV_ITEMS.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                className={({ isActive }) =>
                  "dash-nav-item" + (isActive ? " is-active" : "")
                }
                onClick={() => setMobileMenuOpen(false)}
                data-tooltip={label}
              >
                <Icon />
                <span className="dash-nav-label">{label}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="dash-sidebar-footer">
          <Link to="/profile" className="dash-user">
            <span className="dash-user-avatar">{initials}</span>
            <div className="dash-user-info">
              <span className="dash-user-name">{displayName}</span>
              <span className="dash-user-email">{displayEmail}</span>
            </div>
          </Link>

          <button type="button" onClick={handleLogout} className="dash-logout" data-tooltip="Log out">
            <LogOut /> <span>Log out</span>
          </button>

          {/* Desktop collapse/expand toggle — lives in the footer */}
          <button
            className="dash-collapse-btn"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            data-tooltip={collapsed ? "Expand" : "Collapse"}
          >
            {collapsed ? <PanelLeftOpen /> : <PanelLeftClose />}
            <span className="dash-collapse-label">{collapsed ? "Expand" : "Collapse"}</span>
          </button>
        </div>
      </aside>

      {/* ---------------- MAIN CONTENT ---------------- */}
      <div className="dash-main">
        {/* ---------------- TOP BAR ---------------- */}
        <header className="dash-topbar">
          <div className="dash-topbar-left">
            {/* Mobile hamburger (opens overlay sidebar) */}
            <button
              className="dash-menu-btn"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu />
            </button>
            <Link to="/" className="dash-mobile-brand">
              <span className="dash-mobile-brand-mark">
                <Grid2x2 />
              </span>
            </Link>
            <span className="dash-page-title">Dashboard</span>
          </div>

          <div className="dash-topbar-search">
            <Search />
            <input type="text" placeholder="Search..." />
          </div>

          <div className="dash-topbar-right">
            <button
              type="button"
              className="dash-icon-btn"
              aria-label="Notifications"
            >
              <Bell />
              <span className="dash-icon-btn-dot" />
            </button>

            {/* ---------------- AVATAR DROPDOWN ---------------- */}
            <div className="dash-avatar-menu" ref={menuRef}>
              <button
                type="button"
                className="dash-topbar-avatar-btn"
                onClick={() => setMenuOpen((v) => !v)}
                aria-haspopup="true"
                aria-expanded={menuOpen}
              >
                <span className="dash-topbar-avatar">{initials}</span>
                <ChevronDown size={16} className={`dash-avatar-chevron ${menuOpen ? "open" : ""}`} />
              </button>

              {menuOpen && (
                <div className="dash-avatar-dropdown">
                  <div className="dash-avatar-dropdown-header">
                    <span className="dash-avatar-dropdown-name">{displayName}</span>
                    <span className="dash-avatar-dropdown-email">{displayEmail}</span>
                  </div>
                  <div className="dash-avatar-dropdown-divider" />
                  <Link
                    to="/profile"
                    className="dash-avatar-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <UserIcon size={16} />
                    <span>Profile</span>
                  </Link>
                  <Link
                    to="/settings"
                    className="dash-avatar-dropdown-item"
                    onClick={() => setMenuOpen(false)}
                  >
                    <Settings size={16} />
                    <span>Settings</span>
                  </Link>
                  <div className="dash-avatar-dropdown-divider" />
                  <button
                    type="button"
                    className="dash-avatar-dropdown-item dash-avatar-dropdown-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={16} />
                    <span>Log out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* ---------------- CONTENT ---------------- */}
        <main className="dash-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}