import { useEffect, useState } from "react";

// These match the database ENUM values
const STATUS_OPTIONS = ["Pending", "In Progress", "Completed", "On Hold", "Cancelled"];
const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3360";

export default function MyTasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch tasks from API
  useEffect(() => {
    async function fetchTasks() {
      try {
        setLoading(true);
        setError(null);
        const response = await fetch(`${API_URL}/api/tasks`);
        
        if (!response.ok) {
          throw new Error(`Failed to fetch tasks: ${response.status}`);
        }
        
        const data = await response.json();
        setTasks(data);
      } catch (err) {
        console.error("Error fetching tasks:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    
    fetchTasks();
  }, []);

  // modal state – only editable fields here
  const [showEdit, setShowEdit] = useState(false);
  const [edit, setEdit] = useState({ id: null, description: "", status: STATUS_OPTIONS[0] });
  const [filterStatus, setFilterStatus] = useState("all");

  const pretty = (s) => s; // Status values are already properly formatted
  const doneCount = tasks.filter((t) => t.status === "Completed").length;

  // Filter logic
  const filteredTasks =
    filterStatus === "all"
      ? tasks
      : tasks.filter((t) => t.status === filterStatus);

  const openEdit = (task) => {
    setEdit({ id: task.id, description: task.description || "", status: task.status || STATUS_OPTIONS[0] });
    setShowEdit(true);
  };

  const closeEdit = () => setShowEdit(false);

  const saveEdit = async () => {
    try {
      const response = await fetch(`${API_URL}/api/tasks/${edit.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: edit.status,
          description: edit.description
        })
      });

      if (!response.ok) {
        throw new Error(`Failed to update task: ${response.status}`);
      }

      // Update local state with deep copy to avoid shared references
      setTasks((prev) =>
        prev.map((t) =>
          t.id === edit.id
            ? {
                ...t,
                description: edit.description,
                status: edit.status,
                work: [...t.work], // ensure independent array
              }
            : { ...t, work: [...t.work] }
        )
      );
      setShowEdit(false);
      
      // Optionally show success message
      alert("✅ Task updated successfully!");
    } catch (err) {
      console.error("Error updating task:", err);
      alert(`❌ Failed to update task: ${err.message}`);
    }
  };

  const currentTask = showEdit ? tasks.find((t) => t.id === edit.id) : null;

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading tasks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center bg-white p-6 rounded-lg shadow-md">
          <p className="text-red-600 font-semibold mb-2">❌ Error loading tasks</p>
          <p className="text-gray-600 mb-4">{error}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col">
      <div className="flex-1 p-6 max-w-6xl mx-auto w-full">
        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          My Tasks (Today &amp; Pending)
        </h2>

        {/* Filter dropdown */}
        {tasks.length > 0 && (
          <div className="flex items-center gap-3 mb-4">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-indigo-100 bg-white"
            >
              <option value="all">All</option>
              {STATUS_OPTIONS.map((s) => (
                <option key={s} value={s}>
                  {pretty(s)}
                </option>
              ))}
            </select>

            <button
              onClick={() => setFilterStatus("all")}
              className="bg-indigo-600 text-white px-4 py-2 rounded-md text-sm hover:bg-indigo-700"
            >
              Clear Filter
            </button>
          </div>
        )}

        {/* Tasks table */}
        {tasks.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg mb-2">No tasks assigned yet</p>
            <p className="text-gray-400 text-sm">Tasks will appear here once they are assigned to you</p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="min-w-full border border-gray-300 text-sm text-gray-700">
              <thead className="bg-indigo-600 text-white">
                <tr>
                  <th className="p-3 border">#</th>
                  <th className="p-3 border">Title</th>
                  <th className="p-3 border">Work (Villages)</th>
                  <th className="p-3 border">Assign Date</th>
                  <th className="p-3 border">Remarks</th>
                  <th className="p-3 border">Status</th>
                  <th className="p-3 border">Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredTasks.length === 0 ? (
                  <tr>
                    <td
                      colSpan="7"
                      className="p-4 border text-center text-gray-500 italic"
                    >
                      No tasks found for selected filter.
                    </td>
                  </tr>
                ) : (
                  filteredTasks.map((task, index) => (
                    <tr key={task.id} className="hover:bg-gray-50 even:bg-gray-100 transition">
                      <td className="p-3 border text-center font-medium">{index + 1}</td>
                      <td className="p-3 border">{task.title}</td>
                      
                      {/* Villages shown vertically */}
                      <td className="p-3 border text-center">
                        <ul className="space-y-1">
                          {Array.isArray(task.work) && task.work.length > 0 ? (
                            task.work.map((v, i) => (
                              <li key={i} className="text-gray-800">
                                {v}
                              </li>
                            ))
                          ) : (
                            <li>-</li>
                          )}
                        </ul>
                      </td>

                      <td className="p-3 border text-center">{task.assignDate || "-"}</td>
                      <td className="p-3 border">{task.description || "-"}</td>
                      <td className="p-3 border text-center">{pretty(task.status)}</td>
                      <td className="p-3 border text-center">
                        <button
                          onClick={() => openEdit(task)}
                          className="bg-indigo-600 text-white px-4 py-1 rounded-md text-sm hover:bg-indigo-700 transition"
                        >
                          Update
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {/* Done Count */}
        <div className="mt-6 bg-white border border-gray-200 rounded-md p-3 text-gray-800 text-center font-medium">
          Done: {doneCount} / {tasks.length}
        </div>
      </div>

      {/* Mini modal (smaller; only Remarks + Status editable) */}
      {showEdit && currentTask && (
        <div
          className="fixed inset-0 z-50 bg-black/30 backdrop-blur-[1px] px-4 py-10 sm:py-14 flex items-center justify-center"
          onClick={closeEdit}
        >
          <div
            className="w-full max-w-md rounded-lg bg-white shadow-xl border flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="px-5 py-3 border-b flex items-center justify-between">
              <h3 className="text-lg font-semibold">Update Task</h3>
              <button
                onClick={closeEdit}
                className="rounded-md px-2 py-1 text-gray-600 hover:bg-gray-100"
                aria-label="Close"
              >
                ✕
              </button>
            </div>

            {/* Body */}
            <div className="px-5 py-4 space-y-4 overflow-y-auto max-h-[70vh]">
              <div className="rounded-md border bg-gray-50 px-3 py-2 text-sm">
                <div className="flex items-start gap-2">
                  <span className="min-w-20 text-gray-500">Title:</span>
                  <span className="font-medium text-gray-800">
                    {currentTask.title}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="min-w-20 text-gray-500">Work:</span>
                  <span className="text-gray-800">
                    {currentTask.work.join(", ") || "-"}
                  </span>
                </div>
                <div className="flex items-start gap-2">
                  <span className="min-w-20 text-gray-500">Assign Date:</span>
                  <span className="text-gray-800">
                    {currentTask.assignDate || "-"}
                  </span>
                </div>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Remarks
                </label>
                <textarea
                  rows={3}
                  value={edit.description}
                  onChange={(e) =>
                    setEdit((v) => ({ ...v, description: e.target.value }))
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 outline-none focus:ring-2 focus:ring-indigo-100"
                  placeholder="Add remarks…"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status
                </label>
                <select
                  value={edit.status}
                  onChange={(e) =>
                    setEdit((v) => ({ ...v, status: e.target.value }))
                  }
                  className="w-full rounded-md border border-gray-300 px-3 py-2 bg-white outline-none focus:ring-2 focus:ring-indigo-100"
                >
                  {STATUS_OPTIONS.map((s) => (
                    <option key={s} value={s}>
                      {pretty(s)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Footer */}
            <div className="px-5 py-3 border-t flex items-center justify-end gap-3">
              <button
                onClick={closeEdit}
                className="rounded-md border px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                type="button"
              >
                Cancel
              </button>
              <button
                onClick={saveEdit}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
                type="button"
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
