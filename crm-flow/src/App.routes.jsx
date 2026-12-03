import React from "react";
import { Routes, Route } from "react-router-dom";

// Public Pages
import Home from "./Pages/home/Home";

import Onboarding from "./pages/onboarding/Onboarding";

// Dashboard Layout
import DashboardLayout from "./layouts/DashboardLayout";

// Dashboard Pages
import Dashboard from "./Pages/dashboard/Dashboard";
import UsersTable from "./Pages/usertable/Usertabel";
import Leads from "./Pages/lead/Leads";

// Other Pages
import NotFound from "./Pages/else/NotFound";
import ComingSoon from "./Pages/else/ComingSoon";
import ResetPassword from "./Pages/auth/Resetpassword";
import ForgotPassword from "./Pages/auth/Forgotpassword";
import Login from "./Pages/auth/Login";
import Profile from "./Pages/profile/Profile";
import TenantManagement from "./Pages/tenent/TenantManagement";

const AppRoutes = () => {
  return (
    <Routes>

      {/* ==============================
          PUBLIC ROUTES
      ============================== */}

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<Login/>} />

      <Route
        path="/forgot-password"
        element={<ForgotPassword/>}
      />
      <Route
        path="/reset-password"
        element={<ResetPassword />}
      />

      <Route
        path="/onboarding"
        element={<Onboarding />}
      />


      {/* ==============================
          DASHBOARD ROUTES
      ============================== */}

      <Route path="/" element={<DashboardLayout />}>

        <Route
          path="dashboard"
          element={<Dashboard title="Dashboard" />}
        />

        <Route
          path="leads"
          element={<Leads title="Leads" />}
        />

        <Route
          path="branches"
          element={<ComingSoon title="Branches" />}
        />

        <Route
          path="users"
          element={<UsersTable title="Users" />}
        />
        <Route
          path="profile"
          element={<Profile title="profile" />}
        />

        <Route
          path="team"
          element={<ComingSoon title="Team" />}
        />

        <Route
          path="security"
          element={<ComingSoon title="Security" />}
        />

        <Route
          path="settings"
          element={<TenantManagement title="Settings" />}
        />

      </Route>


      {/* ==============================
          404
      ============================== */}

      <Route
        path="*"
        element={<NotFound />}
      />

    </Routes>
  );
};

export default AppRoutes;