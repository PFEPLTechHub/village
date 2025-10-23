import React from "react";
import { Link } from "react-router-dom";

const Card = ({ to, icon, title, subtitle }) => (
  <Link
    to={to}
    className="group block rounded-xl border border-gray-300 bg-white/90 hover:bg-white shadow-sm hover:shadow-md transition-shadow"
  >
    <div className="p-6 flex flex-col items-center text-center">
      <div className="h-20 w-20 rounded-full bg-gray-900 text-white grid place-items-center shadow-inner mb-4">
        {icon}
      </div>
      <h3 className="text-xl font-semibold text-gray-1000 text-white">{/* ensure contrast */}
        <span className="text-gray-900">{title}</span>
      </h3>
      {subtitle && (
        <p className="mt-1 text-sm text-gray-600">{subtitle}</p>
      )}
    </div>
    {/* subtle ring on hover */}
    <div className="rounded-xl ring-0 ring-indigo-200 group-hover:ring-2 transition" />
  </Link>
);

const IconTask = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" viewBox="0 0 24 24" fill="currentColor">
    <path d="M9 11h8a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2zm0 4h8a1 1 0 1 1 0 2H9a1 1 0 1 1 0-2zM7 8a1 1 0 1 0 0 2h10a1 1 0 1 0 0-2H7zM5 3h10a3 3 0 0 1 3 3v13a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3V6a3 3 0 0 1 3-3z" />
  </svg>
);
const IconMoney = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" viewBox="0 0 24 24" fill="currentColor">
    <path d="M3 6h18a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2zm9 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z" />
  </svg>
);
const IconDashboard = (
  <svg xmlns="http://www.w3.org/2000/svg" className="h-9 w-9" viewBox="0 0 24 24" fill="currentColor">
    <path d="M3 3h8v8H3V3zm10 0h8v5h-8V3zM3 13h8v8H3v-8zm10 7v-9h8v9h-8z" />
  </svg>
);

export default function Home() {
  return (
    <main className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-semibold mb-6">Choose a module</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card
          to="/assign"
          icon={IconTask}
          title="Assign Task"
          subtitle="Create and assign work to employees"
        />
        <Card
          to="/finance"
          icon={IconMoney}
          title="Budgeting and Finance"
          subtitle="Plan, allocate and track budgets"
        />
        <Card
          to="/dashboard"
          icon={IconDashboard}
          title="Dashboard"
          subtitle="Overview and analytics"
        />
      </div>
    </main>
  );
}
