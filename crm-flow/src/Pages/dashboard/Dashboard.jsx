import React from "react";
import { Link } from "react-router-dom";
import "../../styles/theme.css";
import "../../styles/dashboard.css";
import { GitBranch, Users, ShieldCheck, Activity, Plus } from "lucide-react";

/* ---------------------------------------------------------
   Sync — Dashboard
   Renders inside <Outlet /> in DashboardLayout. Stat cards up
   top, then a branches panel and a recent-activity panel below.
--------------------------------------------------------- */

const STATS = [
  { label: "Active branches", value: "3", trend: "+1 this week", icon: GitBranch, down: false },
  { label: "Team members", value: "12", trend: "+2 this week", icon: Users, down: false },
  { label: "Sandbox status", value: "Running", trend: "Stable", icon: ShieldCheck, down: false },
  { label: "Uptime", value: "99.9%", trend: "-0.1%", icon: Activity, down: true },
];

const BRANCHES = [
  { name: "Chennai HQ", location: "Guindy, Chennai", status: "ACTIVE" },
  { name: "Coimbatore", location: "RS Puram, Coimbatore", status: "ACTIVE" },
  { name: "Bengaluru", location: "Indiranagar, Bengaluru", status: "PENDING" },
];

const ACTIVITY = [
  { title: "Branch \"Bengaluru\" added", sub: "Waiting on address verification", time: "2m ago" },
  { title: "Domain connected", sub: "acme.sync.app is now live", time: "1h ago" },
  { title: "Password updated", sub: "Security settings changed", time: "3h ago" },
  { title: "New team member invited", sub: "priya@acme.com", time: "1d ago" },
];

const initialsOf = (name) => {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export default function Dashboard() {
  return (
    <div>
      <div className="dash-header-row">
        <div>
          <h1 className="dash-heading">Welcome back, Jane</h1>
          <p className="dash-subheading">Here's what's happening across your workspace.</p>
        </div>
        <Link to="/dashboard/branches" className="dash-btn-primary">
          <Plus /> Add branch
        </Link>
      </div>

      <div className="dash-stat-grid">
        {STATS.map(({ label, value, trend, icon: Icon, down }) => (
          <div key={label} className="dash-stat-card">
            <div className="dash-stat-top">
              <span className="dash-stat-icon"><Icon /></span>
              <span className={"dash-stat-trend" + (down ? " is-down" : "")}>{trend}</span>
            </div>
            <div className="dash-stat-value">{value}</div>
            <div className="dash-stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="dash-panels">
        <div className="dash-panel">
          <div className="dash-panel-head">
            <span className="dash-panel-title">Branches</span>
            <Link to="/dashboard/branches" className="dash-panel-link">View all</Link>
          </div>
          {BRANCHES.map((b) => (
            <div key={b.name} className="dash-row">
              <span className="dash-row-avatar">{initialsOf(b.name)}</span>
              <div className="dash-row-main">
                <span className="dash-row-title">{b.name}</span>
                <span className="dash-row-sub">{b.location}</span>
              </div>
              <span className="dash-row-badge">{b.status}</span>
            </div>
          ))}
        </div>

        <div className="dash-panel">
          <div className="dash-panel-head">
            <span className="dash-panel-title">Recent activity</span>
          </div>
          {ACTIVITY.map((a) => (
            <div key={a.title} className="dash-row">
              <div className="dash-row-main">
                <span className="dash-row-title">{a.title}</span>
                <span className="dash-row-sub">{a.sub}</span>
              </div>
              <span className="dash-row-time">{a.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}