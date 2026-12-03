import React, { useEffect, useMemo, useState } from "react";
import "../../styles/Usertabel.css";

const ROLES = ["All", "Admin", "Editor", "Viewer"];
const ROLE_OPTIONS = ["Admin", "Editor", "Viewer"];
const STATUS_OPTIONS = ["Active", "Invited", "Suspended"];

const SEED_USERS = [
  { id: 1, name: "Aarthi Ramesh", email: "aarthi.ramesh@syncapp.io", role: "Admin", status: "Active", joined: "2024-02-11" },
  { id: 2, name: "Karthik Subramaniam", email: "karthik.s@syncapp.io", role: "Editor", status: "Active", joined: "2024-05-03" },
  { id: 3, name: "Priya Natarajan", email: "priya.n@syncapp.io", role: "Viewer", status: "Invited", joined: "2024-07-22" },
  { id: 4, name: "Vignesh Kumar", email: "vignesh.k@syncapp.io", role: "Editor", status: "Active", joined: "2024-08-14" },
  { id: 5, name: "Divya Sundaram", email: "divya.s@syncapp.io", role: "Viewer", status: "Suspended", joined: "2024-09-30" },
  { id: 6, name: "Manoj Pillai", email: "manoj.p@syncapp.io", role: "Admin", status: "Active", joined: "2025-01-09" },
  { id: 7, name: "Swetha Balaji", email: "swetha.b@syncapp.io", role: "Editor", status: "Invited", joined: "2025-03-17" },
  { id: 8, name: "Ravikumar Elangovan", email: "ravikumar.e@syncapp.io", role: "Viewer", status: "Active", joined: "2025-06-01" },
];

const EMPTY_FORM = { name: "", email: "", role: "Editor", status: "Invited" };

function initials(name) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join("");
}

function todayISO() {
  return new Date().toISOString().slice(0, 10);
}

function StatusDot({ status }) {
  const cls =
    status === "Active" ? "active" : status === "Invited" ? "invited" : "suspended";
  return <span className={`ut-status-dot ${cls}`} />;
}

/* ---- drawer: shared shell for add / edit / view ---- */
function UserDrawer({ mode, user, onClose, onSubmit }) {
  const isView = mode === "view";
  const [form, setForm] = useState(
    mode === "edit" && user ? { name: user.name, email: user.email, role: user.role, status: user.status } : EMPTY_FORM
  );
  const [error, setError] = useState("");

  useEffect(() => {
    function onKey(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  function update(field, value) {
    setForm((f) => ({ ...f, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      setError("Name and email are required.");
      return;
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    setError("");
    onSubmit(form);
  }

  const title = mode === "add" ? "Add user" : mode === "edit" ? "Edit user" : "User details";

  return (
    <>
      <div className="ut-overlay" onClick={onClose} />
      <div className="ut-drawer" role="dialog" aria-modal="true" aria-label={title}>
        <div className="ut-drawer-header">
          <div>
            <h2 className="ut-drawer-title">{title}</h2>
            {mode !== "add" && user && <p className="ut-drawer-subtitle">{user.email}</p>}
          </div>
          <button className="ut-drawer-close" onClick={onClose} aria-label="Close">
            &times;
          </button>
        </div>

        {isView ? (
          <div className="ut-drawer-body">
            <div className="ut-view-header">
              <div className="ut-view-avatar">{initials(user.name)}</div>
              <div>
                <div className="ut-view-name">{user.name}</div>
                <div className="ut-view-email">{user.email}</div>
              </div>
            </div>
            <div className="ut-detail-list">
              <div className="ut-detail-row">
                <span className="ut-detail-label">Role</span>
                <span className="ut-detail-value">{user.role}</span>
              </div>
              <div className="ut-detail-row">
                <span className="ut-detail-label">Status</span>
                <span className="ut-detail-value">
                  <StatusDot status={user.status} />
                  {user.status}
                </span>
              </div>
              <div className="ut-detail-row">
                <span className="ut-detail-label">Joined</span>
                <span className="ut-detail-value">{user.joined}</span>
              </div>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <div className="ut-drawer-body">
              <div className="ut-field">
                <label className="ut-field-label" htmlFor="ut-name">Full name</label>
                <input
                  id="ut-name"
                  className="ms-input ut-form-input"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="e.g. Aarthi Ramesh"
                  autoFocus
                />
              </div>
              <div className="ut-field">
                <label className="ut-field-label" htmlFor="ut-email">Email</label>
                <input
                  id="ut-email"
                  type="email"
                  className="ms-input ut-form-input"
                  value={form.email}
                  onChange={(e) => update("email", e.target.value)}
                  placeholder="name@syncapp.io"
                />
              </div>
              <div className="ut-field">
                <label className="ut-field-label" htmlFor="ut-role">Role</label>
                <select
                  id="ut-role"
                  className="ms-input ut-form-input"
                  value={form.role}
                  onChange={(e) => update("role", e.target.value)}
                >
                  {ROLE_OPTIONS.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
              </div>
              <div className="ut-field">
                <label className="ut-field-label" htmlFor="ut-status">Status</label>
                <select
                  id="ut-status"
                  className="ms-input ut-form-input"
                  value={form.status}
                  onChange={(e) => update("status", e.target.value)}
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              {error && <div className="ut-field-error">{error}</div>}
            </div>
            <div className="ut-drawer-footer">
              <button type="button" className="ms-btn-ghost ut-cancel-btn" onClick={onClose}>
                Cancel
              </button>
              <button type="submit" className="ms-btn-primary ut-save-btn">
                {mode === "add" ? "Add user" : "Save changes"}
              </button>
            </div>
          </form>
        )}
      </div>
    </>
  );
}

export default function UsersTable({ title = "Users" }) {
  const [users, setUsers] = useState(SEED_USERS);
  const [query, setQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All");
  const [sortKey, setSortKey] = useState("name");
  const [sortDir, setSortDir] = useState("asc");
  const [drawer, setDrawer] = useState({ open: false, mode: null, user: null });

  const filtered = useMemo(() => {
    let rows = users.filter((u) => {
      const matchesQuery =
        u.name.toLowerCase().includes(query.toLowerCase()) ||
        u.email.toLowerCase().includes(query.toLowerCase());
      const matchesRole = roleFilter === "All" || u.role === roleFilter;
      return matchesQuery && matchesRole;
    });
    rows = [...rows].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av < bv) return sortDir === "asc" ? -1 : 1;
      if (av > bv) return sortDir === "asc" ? 1 : -1;
      return 0;
    });
    return rows;
  }, [users, query, roleFilter, sortKey, sortDir]);

  function toggleSort(key) {
    if (sortKey === key) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(key);
      setSortDir("asc");
    }
  }

  function openAdd() {
    setDrawer({ open: true, mode: "add", user: null });
  }
  function openEdit(user) {
    setDrawer({ open: true, mode: "edit", user });
  }
  function openView(user) {
    setDrawer({ open: true, mode: "view", user });
  }
  function closeDrawer() {
    setDrawer({ open: false, mode: null, user: null });
  }

  function handleDrawerSubmit(form) {
    if (drawer.mode === "add") {
      const nextId = users.length ? Math.max(...users.map((u) => u.id)) + 1 : 1;
      setUsers((prev) => [...prev, { id: nextId, joined: todayISO(), ...form }]);
    } else if (drawer.mode === "edit" && drawer.user) {
      setUsers((prev) =>
        prev.map((u) => (u.id === drawer.user.id ? { ...u, ...form } : u))
      );
    }
    closeDrawer();
  }

  function SortHeader({ label, sortByKey }) {
    const active = sortKey === sortByKey;
    return (
      <th onClick={() => toggleSort(sortByKey)} className={`ut-th${active ? " active" : ""}`}>
        {label}
        <span className={`ut-th-arrow${active ? " active" : ""}`}>
          {active && sortDir === "desc" ? "\u2193" : "\u2191"}
        </span>
      </th>
    );
  }

  return (
    <div className="ms-shell ut-page">
      <div className="ut-wrap">
        <div className="ut-header">
          <div>
            <h1 className="ut-title">{title}</h1>
            <p className="ut-subtitle">
              {filtered.length} of {users.length} people
            </p>
          </div>
          <button className="ms-btn-primary ut-invite-btn" onClick={openAdd}>
            + Invite user
          </button>
        </div>

        {/* Controls */}
        <div className="ut-controls">
          <input
            className="ms-input ut-search"
            placeholder="Search by name or email"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <div className="ut-role-group">
            {ROLES.map((r) => (
              <button
                key={r}
                onClick={() => setRoleFilter(r)}
                className={`ms-segment ut-role-btn${roleFilter === r ? " active" : ""}`}
              >
                {r}
              </button>
            ))}
          </div>
        </div>

        {/* Table */}
        <div className="ms-card ut-table-card">
          <div className="ms-scroll ut-table-scroll">
            <table className="ut-table">
              <thead>
                <tr>
                  <SortHeader label="Name" sortByKey="name" />
                  <SortHeader label="Role" sortByKey="role" />
                  <SortHeader label="Status" sortByKey="status" />
                  <SortHeader label="Joined" sortByKey="joined" />
                  <th className="ut-th-spacer" />
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr key={u.id} className="ut-row">
                    <td className="ut-cell">
                      <div className="ut-person" style={{ cursor: "pointer" }} onClick={() => openView(u)}>
                        <div className="ut-avatar">{initials(u.name)}</div>
                        <div>
                          <div className="ut-name">{u.name}</div>
                          <div className="ut-email">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="ut-cell">
                      <span className="ut-role-pill">{u.role}</span>
                    </td>
                    <td className="ut-cell-muted">
                      <StatusDot status={u.status} />
                      {u.status}
                    </td>
                    <td className="ut-cell-muted">{u.joined}</td>
                    <td className="ut-cell-right">
                      <div className="ut-row-actions">
                        <button className="ms-btn-ghost ut-manage-btn" onClick={() => openView(u)}>
                          View
                        </button>
                        <button className="ms-btn-ghost ut-manage-btn" onClick={() => openEdit(u)}>
                          Edit
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="ut-empty">
                      No users match "{query}".
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {drawer.open && (
        <UserDrawer
          mode={drawer.mode}
          user={drawer.user}
          onClose={closeDrawer}
          onSubmit={handleDrawerSubmit}
        />
      )}
    </div>
  );
}