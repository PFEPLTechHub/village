import React, { useEffect, useMemo, useState, useRef } from "react";

// Title options
const TITLE_OPTIONS = [
  { id: "georeference", name: "Georeference" },
  { id: "survey", name: "Survey" },
  { id: "inspection", name: "Inspection" }
];

// Networking config
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3360";
const cx = (...c) => c.filter(Boolean).join(" ");

export default function AssignTask() {
  const [form, setForm] = useState({
    title: "",
    selectedVillages: [],
    assignee: [],
  });
  const [touched, setTouched] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [employees, setEmployees] = useState([]);
  const [villages, setVillages] = useState([]);
  const [villageSearch, setVillageSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Fetch employees and villages on component mount
  useEffect(() => {
    async function fetchData() {
      try {
        setLoading(true);
        const [employeesRes, villagesRes] = await Promise.all([
          fetch(`${API_URL}/api/employees`),
          fetch(`${API_URL}/api/villages`),
        ]);

        if (!employeesRes.ok || !villagesRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const employeesData = await employeesRes.json();
        const villagesData = await villagesRes.json();

        setEmployees(employeesData);
        setVillages(villagesData);
      } catch (err) {
        console.error("Error fetching data:", err);
        alert("❌ Failed to load data. Please check if the API server is running.");
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Close dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const errors = useMemo(() => {
    const e = {};
    if (!form.title.trim()) e.title = "Title is required";
    if (!form.selectedVillages || form.selectedVillages.length === 0) 
      e.villages = "Please choose at least one village";
    if (!form.assignee || form.assignee.length === 0) 
      e.assignee = "Please choose at least one employee";
    return e;
  }, [form]);

  const filteredVillages = villages.filter((v) =>
    v.name.toLowerCase().includes(villageSearch.toLowerCase())
  );

  const handleVillageSelect = (villageId) => {
    setForm((prev) => {
      const alreadySelected = prev.selectedVillages.includes(villageId);
      return alreadySelected
        ? prev
        : { ...prev, selectedVillages: [...prev.selectedVillages, villageId] };
    });
  };

  const removeVillage = (villageId) => {
    setForm((prev) => ({
      ...prev,
      selectedVillages: prev.selectedVillages.filter((id) => id !== villageId),
    }));
  };

  const unassignVillage = async (villageId) => {
    if (!confirm("Are you sure you want to unassign this village? This will set its status to 0.")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/villages/${villageId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 0 })
      });

      if (!response.ok) {
        throw new Error(`Failed to unassign village: ${response.status}`);
      }

      alert("✅ Village unassigned successfully!");
      
      // Refresh villages list
      const villagesRes = await fetch(`${API_URL}/api/villages`);
      if (villagesRes.ok) {
        const villagesData = await villagesRes.json();
        setVillages(villagesData);
      }
    } catch (err) {
      console.error("Error unassigning village:", err);
      alert(`❌ Failed to unassign village: ${err.message}`);
    }
  };

  const setField = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const markTouched = (k) => setTouched((t) => ({ ...t, [k]: true }));

  async function handleCreate(e) {
    e.preventDefault();
    setTouched({ title: true, villages: true, assignee: true });
    if (Object.keys(errors).length) return;

    const payload = {
      title: form.title.trim(),
      villages: form.selectedVillages,
      assignee: form.assignee[0],
    };

    try {
      setSubmitting(true);
      const res = await fetch(`${API_URL}/api/tasks/create`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      
      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded ${res.status}`);
      }
      
      const result = await res.json();
      alert(`✅ Task assigned successfully to ${result.count} village(s)!`);
      
      // Reset form
      setForm({
        title: "",
        selectedVillages: [],
        assignee: [],
      });
      setTouched({});
      setVillageSearch("");

      // Refresh villages list to update assignment status
      const villagesRes = await fetch(`${API_URL}/api/villages`);
      if (villagesRes.ok) {
        const villagesData = await villagesRes.json();
        setVillages(villagesData);
      }
    } catch (err) {
      console.error(err);
      alert(`❌ Failed: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Page Title */}
      <header className="mx-auto max-w-7xl px-4 pt-8 pb-4">
        <h1 className="text-3xl font-bold text-gray-900">Assign Task</h1>
        <p className="mt-1 text-sm text-gray-600">Create and assign new tasks to team members</p>
      </header>

      {/* Card Node */}
      <main className="mx-auto max-w-5xl px-4 pb-12">
        <form onSubmit={handleCreate} className="bg-white rounded-xl shadow-lg border border-gray-200 p-8">
          {/* Title and Assign To in same row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <span className="text-indigo-600">📋</span>
                Task Title
              </label>
              <select
                value={form.title}
                onChange={(e) => setField("title", e.target.value)}
                onBlur={() => markTouched("title")}
                className={cx(
                  "w-full rounded-lg border px-4 py-2.5 bg-white outline-none transition-all",
                  touched.title && errors.title
                    ? "border-red-400 ring-2 ring-red-100"
                    : "border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                )}
              >
                <option value="">Select title…</option>
                {TITLE_OPTIONS.map((opt) => (
                  <option key={opt.id} value={opt.name}>
                    {opt.name}
                  </option>
                ))}
              </select>
              {touched.title && errors.title && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <span>⚠️</span> {errors.title}
                </p>
              )}
            </div>

            {/* Assign To beside Title */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                <span className="text-indigo-600">👤</span>
                Assign To
              </label>
              <select
                value={form.assignee[0] || ""}
                onChange={(e) => setField("assignee", [e.target.value])}
                onBlur={() => markTouched("assignee")}
                className={cx(
                  "w-full rounded-lg border px-4 py-2.5 bg-white outline-none transition-all",
                  touched.assignee && errors.assignee
                    ? "border-red-400 ring-2 ring-red-100"
                    : "border-gray-300 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-100"
                )}
              >
                <option value="">Select employee…</option>
                {employees.map((emp) => (
                  <option key={emp.id} value={emp.id}>
                    {emp.name}
                  </option>
                ))}
              </select>
              {touched.assignee && errors.assignee && (
                <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1">
                  <span>⚠️</span> {errors.assignee}
                </p>
              )}
            </div>
          </div>

          {/* Work (Villages) below */}
          <div className="relative" ref={dropdownRef}>
            <label className="block text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
              <span className="text-indigo-600">🏘️</span>
              Work (Villages)
              {form.selectedVillages.length > 0 && (
                <span className="ml-auto text-xs font-medium px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full">
                  {form.selectedVillages.length} selected
                </span>
              )}
            </label>

            <div
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="w-full rounded-lg border border-gray-300 px-4 py-2.5 bg-white cursor-pointer relative hover:border-indigo-400 transition-all"
            >
              <span className="text-gray-700">Select village…</span>
              <span className="absolute right-4 top-3 text-gray-400 text-lg">▾</span>
            </div>

            {dropdownOpen && (
              <div className="absolute z-20 w-full bg-white border border-gray-300 rounded-lg shadow-xl mt-2 max-h-64 overflow-hidden">
                <div className="p-3 border-b border-gray-200 bg-gray-50">
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
                    <input
                      type="text"
                      placeholder="Search village..."
                      value={villageSearch}
                      onChange={(e) => setVillageSearch(e.target.value)}
                      className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg text-sm outline-none focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400"
                    />
                  </div>
                </div>
                <div className="max-h-48 overflow-y-auto">
                  {filteredVillages.map((v) => (
                    <div
                      key={v.id}
                      onClick={() => handleVillageSelect(v.id)}
                      className="px-4 py-2.5 text-sm hover:bg-indigo-50 cursor-pointer flex items-center justify-between transition-colors border-b border-gray-100 last:border-b-0"
                    >
                      <span className="font-medium text-gray-700">{v.name}</span>
                      {v.isAssigned === 1 && (
                        <span className="text-xs px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full font-medium">
                          ✓ Assigned
                        </span>
                      )}
                    </div>
                  ))}
                  {filteredVillages.length === 0 && (
                    <div className="px-4 py-6 text-sm text-gray-500 text-center">
                      No results found
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Already Assigned Villages from Database */}
            <div className="mt-6 border border-gray-200 rounded-xl bg-white overflow-hidden shadow-md">
              <div className="px-5 py-3 bg-gradient-to-r from-gray-800 to-gray-700 text-white flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-lg">📊</span>
                  <p className="text-sm font-semibold">Currently Assigned Villages</p>
                </div>
                {villages.filter(v => v.isAssigned === 1).length > 0 && (
                  <span className="text-xs px-2.5 py-1 bg-white/20 rounded-full font-medium">
                    {villages.filter(v => v.isAssigned === 1).length} Active
                  </span>
                )}
              </div>
              {villages.filter(v => v.isAssigned === 1).length > 0 ? (
                <div className="max-h-48 overflow-y-auto bg-gray-50">
                  <div className="p-4 space-y-2.5">
                    {villages.filter(v => v.isAssigned === 1).map((village, index) => (
                      <div
                        key={village.id}
                        className="flex items-center justify-between px-4 py-3.5 bg-white border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all group"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="flex items-center justify-center w-7 h-7 rounded-full bg-gradient-to-br from-green-100 to-green-50 text-green-700 text-xs font-bold border border-green-200">
                            {index + 1}
                          </span>
                          <span className="text-sm font-semibold text-gray-800">{village.name}</span>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <span className="text-xs px-2.5 py-1 bg-green-50 text-green-700 border border-green-200 rounded-md font-semibold">
                            ✓ Active
                          </span>
                          <button
                            type="button"
                            onClick={() => unassignVillage(village.id)}
                            className="opacity-0 group-hover:opacity-100 flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 hover:text-white hover:bg-red-600 bg-red-50 border border-red-200 rounded-lg transition-all hover:scale-105"
                            title="Unassign this village"
                          >
                            <span className="text-sm">✕</span>
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-12 text-center bg-gray-50">
                  <div className="text-5xl mb-3">🏘️</div>
                  <p className="text-gray-600 text-sm font-semibold">No Assigned Villages</p>
                  <p className="text-gray-400 text-xs mt-1.5">All villages are available for new assignments</p>
                </div>
              )}
            </div>

            {touched.villages && errors.villages && (
              <p className="mt-2 text-xs text-red-600 flex items-center gap-1">
                <span>⚠️</span> {errors.villages}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="mt-8 pt-6 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              {form.selectedVillages.length > 0 ? (
                <span className="flex items-center gap-2">
                  <span className="text-green-600">✓</span>
                  Ready to assign to {form.selectedVillages.length} village{form.selectedVillages.length !== 1 ? 's' : ''}
                </span>
              ) : (
                <span>Select at least one village to continue</span>
              )}
            </p>
            <button
              type="submit"
              disabled={submitting}
              className={cx(
                "inline-flex items-center gap-2 rounded-lg px-6 py-3 font-semibold text-white shadow-md transition-all",
                !submitting && "bg-indigo-600 hover:bg-indigo-700 hover:shadow-lg transform hover:-translate-y-0.5",
                submitting && "bg-indigo-400 cursor-not-allowed"
              )}
            >
              {submitting ? (
                <>
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Creating…</span>
                </>
              ) : (
                <>
                  <span>✓</span>
                  <span>Create Task</span>
                </>
              )}
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
