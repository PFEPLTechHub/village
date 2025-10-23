import React from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

export default function Layout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('userEmail');
    navigate('/login');
  };

  const linkCls = (to) =>
    pathname === to
      ? "px-4 py-2 rounded-lg bg-white/10 text-white font-semibold border-b-2 border-white"
      : "px-4 py-2 rounded-lg text-white/90 hover:bg-white/10 hover:text-white font-medium transition-all";

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navbar */}
      <nav className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-indigo-800 shadow-lg">
        <div className="mx-auto max-w-7xl px-4 py-4">
          <div className="flex items-center justify-between">
            {/* Logo/Brand */}
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                <span className="text-2xl">📋</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-white">TaskFlow</h1>
                <p className="text-xs text-indigo-200">Village Management</p>
              </div>
            </Link>

            {/* Navigation Links */}
            <div className="flex items-center gap-2">
              <Link to="/dashboard" className={linkCls("/dashboard")}>
                <span className="flex items-center gap-2">
                  <span>📊</span>
                  <span>Dashboard</span>
                </span>
              </Link>
              
              <Link to="/assign" className={linkCls("/assign")}>
                <span className="flex items-center gap-2">
                  <span>✏️</span>
                  <span>Assign Task</span>
                </span>
              </Link>

              <Link to="/employees" className={linkCls("/employees")}>
                <span className="flex items-center gap-2">
                  <span>👥</span>
                  <span>My Tasks</span>
                </span>
              </Link>

              {/* User Profile & Logout */}
              <div className="ml-4 flex items-center gap-3">
                <div className="px-3 py-2 rounded-lg bg-white/10 text-white font-medium flex items-center gap-2">
                  <div className="w-8 h-8 bg-white rounded-full flex items-center justify-center">
                    <span className="text-indigo-600 font-bold text-sm">M</span>
                  </div>
                  <span>Manager</span>
                </div>
                
                <button
                  onClick={handleLogout}
                  className="px-3 py-2 rounded-lg text-white/90 hover:bg-white/10 hover:text-white font-medium transition-all flex items-center gap-2"
                  title="Logout"
                >
                  <span>🚪</span>
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Routed page contents */}
      <Outlet />
    </div>
  );
}

