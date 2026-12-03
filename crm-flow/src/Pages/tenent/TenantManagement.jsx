import React, { useState, useEffect } from "react";
import "./TenantManagement.css";
import { getProfile } from "../../api/auth"; // Import the getProfile function
import api from "../../api/api";

const initialRoles = [
  {
    id: 1,
    name: "Owner",
    description: "Full access to the organization",
    users: 1,
    permissions: {
      dashboard: ["view"],
      users: ["view", "create", "edit", "delete"],
      branches: ["view", "create", "edit", "delete"],
      customers: ["view", "create", "edit", "delete"],
      orders: ["view", "create", "edit", "delete"],
      reports: ["view", "export"],
      settings: ["view", "edit"],
    },
  },
  {
    id: 2,
    name: "Admin",
    description: "Manage users and organization data",
    users: 2,
    permissions: {
      dashboard: ["view"],
      users: ["view", "create", "edit"],
      branches: ["view", "create", "edit"],
      customers: ["view", "create", "edit", "delete"],
      orders: ["view", "create", "edit"],
      reports: ["view", "export"],
      settings: ["view"],
    },
  },
  {
    id: 3,
    name: "Manager",
    description: "Manage branch operations",
    users: 4,
    permissions: {
      dashboard: ["view"],
      users: ["view"],
      branches: ["view"],
      customers: ["view", "create", "edit"],
      orders: ["view", "create", "edit"],
      reports: ["view"],
      settings: [],
    },
  },
  {
    id: 4,
    name: "Staff",
    description: "Basic operational access",
    users: 12,
    permissions: {
      dashboard: ["view"],
      users: [],
      branches: [],
      customers: ["view", "create"],
      orders: ["view", "create"],
      reports: [],
      settings: [],
    },
  },
];

const permissionGroups = [
  {
    key: "dashboard",
    label: "Dashboard",
  },
  {
    key: "users",
    label: "Users",
  },
  {
    key: "branches",
    label: "Branches",
  },
  {
    key: "customers",
    label: "Customers",
  },
  {
    key: "orders",
    label: "Orders",
  },
  {
    key: "reports",
    label: "Reports",
  },
  {
    key: "settings",
    label: "Settings",
  },
];

const permissionTypes = [
  "view",
  "create",
  "edit",
  "delete",
  "export",
];

export default function TenantManagement() {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [organizationData, setOrganizationData] = useState(null);

  const [roles, setRoles] = useState(initialRoles);
  const [users, setUsers] = useState([]);
  const [branches, setBranches] = useState([]);

  const [selectedRole, setSelectedRole] = useState(initialRoles[0]);

  const [showRoleModal, setShowRoleModal] = useState(false);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showBranchModal, setShowBranchModal] = useState(false);

  const [newRole, setNewRole] = useState({
    name: "",
    description: "",
  });

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    role: "Staff",
    branch: "Erode Branch",
  });

  const [newBranch, setNewBranch] = useState({
    name: "",
    location: "",
    contact: "",
  });

  // -----------------------------
  // FETCH ORGANIZATION DATA
  // -----------------------------

  useEffect(() => {
    fetchOrganizationData();
  }, []);

  const fetchOrganizationData = async () => {
    try {
      setLoading(true);
      
      // Fetch current user profile with organization details
      const profileResponse = await getProfile();
      
      if (profileResponse.success && profileResponse.user) {
        const { user } = profileResponse;
        
        // Set organization data
        setOrganizationData({
          id: user.organization?.id || null,
          domainId: user.organization?.domainId || "",
          companyName: user.organization?.companyName || "VRISM Technologies",
          status: "Active",
        });

        // Set current user as first user if not already in users list
        const currentUser = {
          id: user.id,
          name: user.fullName,
          email: user.email,
          role: user.role.charAt(0).toUpperCase() + user.role.slice(1), // Capitalize role
          branch: "All Branches", // Default branch
          status: "Active",
        };

        // Check if user already exists in the list
        const userExists = users.some(u => u.id === currentUser.id);
        if (!userExists) {
          setUsers([currentUser, ...users]);
        }

        // Fetch additional users
        await fetchUsers();
        await fetchBranches();
      }
    } catch (error) {
      console.error("Error fetching organization data:", error);
    } finally {
      setLoading(false);
    }
  };

  // -----------------------------
  // FETCH USERS
  // -----------------------------

  const fetchUsers = async () => {
    try {
      // Replace this with your actual API endpoint for fetching users
      const response = await api.get("/users");
      if (response.data.success) {
        setUsers(response.data.users);
      }
    } catch (error) {
      console.error("Error fetching users:", error);
      // Use mock data if API fails
      setUsers([
        {
          id: 1,
          name: "Arul",
          email: "arul@vrism.com",
          role: "Owner",
          branch: "All Branches",
          status: "Active",
        },
        {
          id: 2,
          name: "Deepak",
          email: "deepak@vrism.com",
          role: "Admin",
          branch: "Erode Branch",
          status: "Active",
        },
        {
          id: 3,
          name: "Kumar",
          email: "kumar@vrism.com",
          role: "Manager",
          branch: "Chennai Branch",
          status: "Active",
        },
        {
          id: 4,
          name: "Ravi",
          email: "ravi@vrism.com",
          role: "Staff",
          branch: "Erode Branch",
          status: "Inactive",
        },
      ]);
    }
  };

  // -----------------------------
  // FETCH BRANCHES
  // -----------------------------

  const fetchBranches = async () => {
    try {
      // Replace this with your actual API endpoint for fetching branches
      const response = await api.get("/branches");
      if (response.data.success) {
        setBranches(response.data.branches);
      }
    } catch (error) {
      console.error("Error fetching branches:", error);
      // Use mock data if API fails
      setBranches([
        {
          id: 1,
          name: "Erode Branch",
          location: "Erode, Tamil Nadu",
          contact: "+91 9876543210",
          users: 8,
          status: "Active",
        },
        {
          id: 2,
          name: "Chennai Branch",
          location: "Chennai, Tamil Nadu",
          contact: "+91 9876543211",
          users: 6,
          status: "Active",
        },
      ]);
    }
  };

  // -----------------------------
  // CREATE ROLE
  // -----------------------------

  const createRole = async () => {
    if (!newRole.name.trim()) return;

    try {
      // Replace with your actual API endpoint
      const response = await api.post("/roles", {
        name: newRole.name,
        description: newRole.description,
        permissions: {},
      });

      if (response.data.success) {
        const role = {
          id: response.data.role.id || Date.now(),
          name: newRole.name,
          description: newRole.description,
          users: 0,
          permissions: {},
        };

        permissionGroups.forEach((group) => {
          role.permissions[group.key] = [];
        });

        setRoles([...roles, role]);
        setNewRole({ name: "", description: "" });
        setShowRoleModal(false);
      }
    } catch (error) {
      console.error("Error creating role:", error);
      
      // Fallback to local creation
      const role = {
        id: Date.now(),
        name: newRole.name,
        description: newRole.description,
        users: 0,
        permissions: {},
      };

      permissionGroups.forEach((group) => {
        role.permissions[group.key] = [];
      });

      setRoles([...roles, role]);
      setNewRole({ name: "", description: "" });
      setShowRoleModal(false);
    }
  };

  // -----------------------------
  // CREATE USER
  // -----------------------------

  const createUser = async () => {
    if (!newUser.name || !newUser.email) return;

    try {
      // Replace with your actual API endpoint
      const response = await api.post("/users", {
        fullName: newUser.name,
        email: newUser.email,
        role: newUser.role.toLowerCase(),
        branch: newUser.branch,
      });

      if (response.data.success) {
        const user = {
          id: response.data.user.id || Date.now(),
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
          branch: newUser.branch,
          status: "Active",
        };

        setUsers([...users, user]);
        setNewUser({
          name: "",
          email: "",
          role: "Staff",
          branch: "Erode Branch",
        });
        setShowUserModal(false);
      }
    } catch (error) {
      console.error("Error creating user:", error);
      
      // Fallback to local creation
      const user = {
        id: Date.now(),
        ...newUser,
        status: "Active",
      };

      setUsers([...users, user]);
      setNewUser({
        name: "",
        email: "",
        role: "Staff",
        branch: "Erode Branch",
      });
      setShowUserModal(false);
    }
  };

  // -----------------------------
  // CREATE BRANCH
  // -----------------------------

  const createBranch = async () => {
    if (!newBranch.name) return;

    try {
      // Replace with your actual API endpoint
      const response = await api.post("/branches", {
        name: newBranch.name,
        location: newBranch.location,
        contact: newBranch.contact,
      });

      if (response.data.success) {
        const branch = {
          id: response.data.branch.id || Date.now(),
          ...newBranch,
          users: 0,
          status: "Active",
        };

        setBranches([...branches, branch]);
        setNewBranch({ name: "", location: "", contact: "" });
        setShowBranchModal(false);
      }
    } catch (error) {
      console.error("Error creating branch:", error);
      
      // Fallback to local creation
      const branch = {
        id: Date.now(),
        ...newBranch,
        users: 0,
        status: "Active",
      };

      setBranches([...branches, branch]);
      setNewBranch({ name: "", location: "", contact: "" });
      setShowBranchModal(false);
    }
  };

  // -----------------------------
  // PERMISSION TOGGLE
  // -----------------------------

  const togglePermission = async (group, permission) => {
    if (selectedRole.name === "Owner") return;

    const currentPermissions = selectedRole.permissions[group] || [];
    let updatedPermissions;

    if (currentPermissions.includes(permission)) {
      updatedPermissions = currentPermissions.filter(
        (item) => item !== permission
      );
    } else {
      updatedPermissions = [...currentPermissions, permission];
    }

    const updatedRole = {
      ...selectedRole,
      permissions: {
        ...selectedRole.permissions,
        [group]: updatedPermissions,
      },
    };

    setSelectedRole(updatedRole);
    setRoles(
      roles.map((role) =>
        role.id === updatedRole.id ? updatedRole : role
      )
    );

    // Update permissions in the backend
    try {
      await api.put(`/roles/${selectedRole.id}/permissions`, {
        permissions: updatedRole.permissions,
      });
    } catch (error) {
      console.error("Error updating permissions:", error);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner">Loading...</div>
      </div>
    );
  }

  return (
    <div className="tenant-page">

      {/* =========================
          HEADER
      ========================== */}

      <div className="tenant-header">

        <div>
          <div className="breadcrumb">
            Organization / Settings
          </div>

          <h1>Organization Management</h1>

          <p>
            Manage your organization, branches, users,
            roles and permissions.
          </p>
        </div>

        <div className="organization-selector">
          <div className="org-avatar">
            {organizationData?.companyName?.charAt(0) || "V"}
          </div>

          <div>
            <span>Organization</span>
            <strong>{organizationData?.companyName || "VRISM Technologies"}</strong>
          </div>

          <span className="arrow">⌄</span>
        </div>

      </div>

      {/* =========================
          TABS
      ========================== */}

      <div className="tenant-tabs">

        <button
          className={activeTab === "overview" ? "active" : ""}
          onClick={() => setActiveTab("overview")}
        >
          Overview
        </button>

        <button
          className={activeTab === "users" ? "active" : ""}
          onClick={() => setActiveTab("users")}
        >
          Users
          <span className="tab-count">
            {users.length}
          </span>
        </button>

        <button
          className={activeTab === "branches" ? "active" : ""}
          onClick={() => setActiveTab("branches")}
        >
          Branches
          <span className="tab-count">
            {branches.length}
          </span>
        </button>

        <button
          className={activeTab === "roles" ? "active" : ""}
          onClick={() => setActiveTab("roles")}
        >
          Roles & Permissions
        </button>

      </div>

      {/* =========================
          OVERVIEW
      ========================== */}

      {activeTab === "overview" && (

        <div className="content">

          <div className="stats-grid">

            <div className="stat-card">
              <div className="stat-icon purple">
                🏢
              </div>

              <div>
                <span>Organization</span>
                <strong>{organizationData?.companyName || "VRISM Technologies"}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">
                👥
              </div>

              <div>
                <span>Total Users</span>
                <strong>{users.length}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">
                🏬
              </div>

              <div>
                <span>Branches</span>
                <strong>{branches.length}</strong>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">
                🔐
              </div>

              <div>
                <span>Roles</span>
                <strong>{roles.length}</strong>
              </div>
            </div>

          </div>

          <div className="overview-grid">

            <div className="panel">

              <div className="panel-header">
                <div>
                  <h2>Organization Details</h2>
                  <p>
                    Tenant information
                  </p>
                </div>

                <button className="secondary-btn">
                  Edit
                </button>
              </div>

              <div className="details-grid">

                <div>
                  <label>Company Name</label>
                  <strong>
                    {organizationData?.companyName || "VRISM Technologies"}
                  </strong>
                </div>

                <div>
                  <label>Organization ID</label>
                  <strong className="mono">
                    {organizationData?.domainId || "org_001"}
                  </strong>
                </div>

                <div>
                  <label>Domain</label>
                  <strong>
                    {organizationData?.domainId ? `${organizationData.domainId}.com` : "vrism.com"}
                  </strong>
                </div>

                <div>
                  <label>Status</label>
                  <span className="status active">
                    {organizationData?.status || "Active"}
                  </span>
                </div>

              </div>

            </div>

            <div className="panel">

              <div className="panel-header">
                <div>
                  <h2>Tenant Security</h2>
                  <p>
                    Data isolation status
                  </p>
                </div>

                <span className="secure">
                  ✓ Secure
                </span>
              </div>

              <div className="security-list">

                <div>
                  <span>Organization Isolation</span>
                  <strong>Enabled</strong>
                </div>

                <div>
                  <span>Role Based Access</span>
                  <strong>Enabled</strong>
                </div>

                <div>
                  <span>Branch Restrictions</span>
                  <strong>Enabled</strong>
                </div>

              </div>

            </div>

          </div>

        </div>
      )}

      {/* =========================
          USERS
      ========================== */}

      {activeTab === "users" && (

        <div className="content">

          <div className="page-toolbar">

            <div>
              <h2>Users</h2>
              <p>
                Manage users inside this organization.
              </p>
            </div>

            <button
              className="primary-btn"
              onClick={() => setShowUserModal(true)}
            >
              + Add User
            </button>

          </div>

          <div className="table-panel">

            <table>

              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Branch</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>

                {users.map((user) => (

                  <tr key={user.id}>

                    <td>

                      <div className="user-cell">

                        <div className="user-avatar">
                          {user.name?.charAt(0)?.toUpperCase() || "U"}
                        </div>

                        <div>
                          <strong>
                            {user.name}
                          </strong>

                          <span>
                            {user.email}
                          </span>
                        </div>

                      </div>

                    </td>

                    <td>
                      <span className="role-badge">
                        {user.role}
                      </span>
                    </td>

                    <td>
                      {user.branch || "All Branches"}
                    </td>

                    <td>
                      <span
                        className={`status ${
                          user.status?.toLowerCase() || "active"
                        }`}
                      >
                        {user.status || "Active"}
                      </span>
                    </td>

                    <td>

                      <button className="icon-btn">
                        ⋮
                      </button>

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>
      )}

      {/* =========================
          BRANCHES
      ========================== */}

      {activeTab === "branches" && (

        <div className="content">

          <div className="page-toolbar">

            <div>
              <h2>Branches</h2>
              <p>
                Manage organization branches.
              </p>
            </div>

            <button
              className="primary-btn"
              onClick={() => setShowBranchModal(true)}
            >
              + Add Branch
            </button>

          </div>

          <div className="branch-grid">

            {branches.map((branch) => (

              <div
                className="branch-card"
                key={branch.id}
              >

                <div className="branch-top">

                  <div className="branch-icon">
                    🏢
                  </div>

                  <button className="icon-btn">
                    ⋮
                  </button>

                </div>

                <h3>{branch.name}</h3>

                <p>
                  📍 {branch.location}
                </p>

                <p>
                  ☎ {branch.contact}
                </p>

                <div className="branch-footer">

                  <span>
                    👥 {branch.users || 0} Users
                  </span>

                  <span className="status active">
                    {branch.status || "Active"}
                  </span>

                </div>

              </div>

            ))}

          </div>

        </div>
      )}

      {/* =========================
          ROLES
      ========================== */}

      {activeTab === "roles" && (

        <div className="content">

          <div className="page-toolbar">

            <div>
              <h2>Roles & Permissions</h2>
              <p>
                Control what each role can access.
              </p>
            </div>

            <button
              className="primary-btn"
              onClick={() => setShowRoleModal(true)}
            >
              + Create Role
            </button>

          </div>

          <div className="roles-layout">

            {/* ROLE LIST */}

            <div className="roles-list">

              <div className="role-list-title">
                Roles
              </div>

              {roles.map((role) => (

                <button
                  key={role.id}
                  className={
                    selectedRole.id === role.id
                      ? "role-item selected"
                      : "role-item"
                  }
                  onClick={() => setSelectedRole(role)}
                >

                  <div className="role-item-icon">
                    🔐
                  </div>

                  <div>
                    <strong>
                      {role.name}
                    </strong>

                    <span>
                      {role.users} users
                    </span>
                  </div>

                  <span>
                    ›
                  </span>

                </button>

              ))}

            </div>

            {/* PERMISSIONS */}

            <div className="permissions-panel">

              <div className="permissions-header">

                <div>
                  <div className="role-title-row">

                    <h2>
                      {selectedRole.name}
                    </h2>

                    {selectedRole.name === "Owner" && (
                      <span className="system-role">
                        System Role
                      </span>
                    )}

                  </div>

                  <p>
                    {selectedRole.description}
                  </p>
                </div>

                <button className="secondary-btn">
                  Save Changes
                </button>

              </div>

              <div className="permission-info">
                Permissions assigned to this role
              </div>

              <div className="permission-table">

                <div className="permission-row header">

                  <div>
                    Permission
                  </div>

                  {permissionTypes.map(
                    (permission) => (
                      <div key={permission}>
                        {permission}
                      </div>
                    )
                  )}

                </div>

                {permissionGroups.map((group) => (

                  <div
                    className="permission-row"
                    key={group.key}
                  >

                    <div className="permission-name">
                      {group.label}
                    </div>

                    {permissionTypes.map(
                      (permission) => {

                        const checked =
                          selectedRole.permissions[
                            group.key
                          ]?.includes(permission);

                        return (

                          <div
                            key={permission}
                            className="permission-checkbox"
                          >

                            <input
                              type="checkbox"
                              checked={!!checked}
                              disabled={
                                selectedRole.name ===
                                "Owner"
                              }
                              onChange={() =>
                                togglePermission(
                                  group.key,
                                  permission
                                )
                              }
                            />

                          </div>

                        );
                      }
                    )}

                  </div>

                ))}

              </div>

              {selectedRole.name === "Owner" && (

                <div className="owner-warning">
                  🔒 Owner has full organization access
                  and permissions cannot be modified.
                </div>

              )}

            </div>

          </div>

        </div>
      )}

      {/* =========================
          USER MODAL
      ========================== */}

      {showUserModal && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <div>
                <h2>Add User</h2>
                <p>
                  Add a user to this organization.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowUserModal(false)
                }
              >
                ×
              </button>

            </div>

            <div className="form">

              <label>
                Full Name

                <input
                  value={newUser.name}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      name: e.target.value,
                    })
                  }
                  placeholder="Enter full name"
                />

              </label>

              <label>
                Email

                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      email: e.target.value,
                    })
                  }
                  placeholder="user@example.com"
                />

              </label>

              <label>
                Role

                <select
                  value={newUser.role}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      role: e.target.value,
                    })
                  }
                >

                  {roles.map((role) => (
                    <option
                      key={role.id}
                      value={role.name}
                    >
                      {role.name}
                    </option>
                  ))}

                </select>

              </label>

              <label>
                Branch

                <select
                  value={newUser.branch}
                  onChange={(e) =>
                    setNewUser({
                      ...newUser,
                      branch: e.target.value,
                    })
                  }
                >

                  <option>
                    All Branches
                  </option>

                  {branches.map((branch) => (
                    <option
                      key={branch.id}
                      value={branch.name}
                    >
                      {branch.name}
                    </option>
                  ))}

                </select>

              </label>

            </div>

            <div className="modal-actions">

              <button
                className="secondary-btn"
                onClick={() =>
                  setShowUserModal(false)
                }
              >
                Cancel
              </button>

              <button
                className="primary-btn"
                onClick={createUser}
              >
                Add User
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =========================
          BRANCH MODAL
      ========================== */}

      {showBranchModal && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <div>
                <h2>Add Branch</h2>
                <p>
                  Create a new organization branch.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowBranchModal(false)
                }
              >
                ×
              </button>

            </div>

            <div className="form">

              <label>
                Branch Name

                <input
                  value={newBranch.name}
                  onChange={(e) =>
                    setNewBranch({
                      ...newBranch,
                      name: e.target.value,
                    })
                  }
                  placeholder="Erode Branch"
                />

              </label>

              <label>
                Location

                <input
                  value={newBranch.location}
                  onChange={(e) =>
                    setNewBranch({
                      ...newBranch,
                      location: e.target.value,
                    })
                  }
                  placeholder="Erode, Tamil Nadu"
                />

              </label>

              <label>
                Contact

                <input
                  value={newBranch.contact}
                  onChange={(e) =>
                    setNewBranch({
                      ...newBranch,
                      contact: e.target.value,
                    })
                  }
                  placeholder="+91 XXXXX XXXXX"
                />

              </label>

            </div>

            <div className="modal-actions">

              <button
                className="secondary-btn"
                onClick={() =>
                  setShowBranchModal(false)
                }
              >
                Cancel
              </button>

              <button
                className="primary-btn"
                onClick={createBranch}
              >
                Create Branch
              </button>

            </div>

          </div>

        </div>
      )}

      {/* =========================
          ROLE MODAL
      ========================== */}

      {showRoleModal && (

        <div className="modal-overlay">

          <div className="modal">

            <div className="modal-header">

              <div>
                <h2>Create Role</h2>
                <p>
                  Create a custom role.
                </p>
              </div>

              <button
                onClick={() =>
                  setShowRoleModal(false)
                }
              >
                ×
              </button>

            </div>

            <div className="form">

              <label>
                Role Name

                <input
                  value={newRole.name}
                  onChange={(e) =>
                    setNewRole({
                      ...newRole,
                      name: e.target.value,
                    })
                  }
                  placeholder="e.g. Accountant"
                />

              </label>

              <label>
                Description

                <textarea
                  value={newRole.description}
                  onChange={(e) =>
                    setNewRole({
                      ...newRole,
                      description: e.target.value,
                    })
                  }
                  placeholder="Describe what this role does..."
                />

              </label>

            </div>

            <div className="modal-actions">

              <button
                className="secondary-btn"
                onClick={() =>
                  setShowRoleModal(false)
                }
              >
                Cancel
              </button>

              <button
                className="primary-btn"
                onClick={createRole}
              >
                Create Role
              </button>

            </div>

          </div>

        </div>
      )}

    </div>
  );
}