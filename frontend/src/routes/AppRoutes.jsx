import React from "react";
import { Routes, Route, Navigate, Outlet } from "react-router-dom";
import { useSelector } from "react-redux";

import DashboardLayout from "../components/common/DashboardLayout";

import TeamView from "../pages/dashboard/TeamView";
import CallLogs from "../pages/calls/CallLogs";
import Billing from "../pages/dashboard/Billing";
import Settings from "../pages/dashboard/Settings";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import Chatbox from "../pages/chat";

const ProtectedRoute = () => {
  const { user, token, loading } = useSelector((state) => state.auth);

  if (loading) return null;

  if (!user && !token) {
    return <Navigate to="/login" replace />;
  }

  return (
    <DashboardLayout>
      <Outlet />
    </DashboardLayout>
  );
};

const AppRoutes = () => {
  const { user } = useSelector((state) => state.auth);

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <Register />}
      />

      {/* Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<TeamView />} />
        <Route path="/team" element={<TeamView />} />
        <Route path="/chats" element={<Chatbox />} />
        <Route path="/logs" element={<CallLogs />} />
        <Route path="/billing" element={<Billing />} />
        <Route path="/settings" element={<Settings />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

export default AppRoutes;