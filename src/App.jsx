import React, { Suspense, lazy } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Login from "./pages/Login.jsx";
import Home from "./pages/Home.jsx";
import AssignTask from "./pages/AssignTask.jsx";
import Finance from "./pages/Finance.jsx";
import Dashboard from "./pages/Dashboard.jsx";

// Lazy-load coworker's page
const Employee = lazy(() => import("./pages/Employee.jsx"));

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Login />} />
        
        {/* Protected Routes */}
        <Route element={<ProtectedRoute><Layout /></ProtectedRoute>}>
          <Route path="/" element={<Home />} />
          <Route path="/assign" element={<AssignTask />} />
          <Route path="/finance" element={<Finance />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route
            path="/employees"
            element={
              <Suspense fallback={<div className="p-6">Loading…</div>}>
                <Employee />
              </Suspense>
            }
          />
        </Route>
        
        {/* Redirect to login for unknown routes */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
