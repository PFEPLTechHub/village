import React, { useState, useEffect, useMemo } from "react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3360";

const STATUS_OPTIONS = ["All", "Pending", "In Progress", "Completed", "On Hold", "Cancelled"];

// Dummy data for demo purposes
const DUMMY_EMPLOYEES = [
  { empId: 1, empName: "Abu Kazi" },
  { empId: 2, empName: "Azhar Khan" },
  { empId: 3, empName: "Imad Kazi" },
  { empId: 4, empName: "Mayuri Jadhav" },
  { empId: 5, empName: "Samarth Chalse" },
  { empId: 6, empName: "Nikita Chaware" },
  { empId: 7, empName: "Tushar Parab" },
  { empId: 8, empName: "Vinod Redekar" }
];

const DUMMY_TASKS = [
  { id: 1, title: "Georeference Survey", assigneeName: "Abu Kazi", status: "Completed", assignDate: "2024-10-15" },
  { id: 2, title: "Land Assessment", assigneeName: "Abu Kazi", status: "Completed", assignDate: "2024-10-16" },
  { id: 3, title: "Property Mapping", assigneeName: "Abu Kazi", status: "Completed", assignDate: "2024-10-17" },
  { id: 4, title: "Boundary Survey", assigneeName: "Azhar Khan", status: "Completed", assignDate: "2024-10-14" },
  { id: 5, title: "Village Inspection", assigneeName: "Azhar Khan", status: "Completed", assignDate: "2024-10-18" },
  { id: 6, title: "Road Assessment", assigneeName: "Imad Kazi", status: "In Progress", assignDate: "2024-10-19" },
  { id: 7, title: "Water Source Survey", assigneeName: "Imad Kazi", status: "Completed", assignDate: "2024-10-13" },
  { id: 8, title: "Infrastructure Check", assigneeName: "Imad Kazi", status: "Completed", assignDate: "2024-10-20" },
  { id: 9, title: "Environmental Study", assigneeName: "Imad Kazi", status: "Completed", assignDate: "2024-10-21" },
  { id: 10, title: "Soil Analysis", assigneeName: "Mayuri Jadhav", status: "Completed", assignDate: "2024-10-12" },
  { id: 11, title: "Crop Assessment", assigneeName: "Mayuri Jadhav", status: "Completed", assignDate: "2024-10-14" },
  { id: 12, title: "Irrigation Survey", assigneeName: "Samarth Chalse", status: "Completed", assignDate: "2024-10-16" },
  { id: 13, title: "Agricultural Report", assigneeName: "Samarth Chalse", status: "Completed", assignDate: "2024-10-18" },
  { id: 14, title: "Housing Survey", assigneeName: "Nikita Chaware", status: "Completed", assignDate: "2024-10-15" },
  { id: 15, title: "Population Census", assigneeName: "Nikita Chaware", status: "In Progress", assignDate: "2024-10-20" },
  { id: 16, title: "Health Facility Check", assigneeName: "Tushar Parab", status: "Completed", assignDate: "2024-10-13" },
  { id: 17, title: "Education Survey", assigneeName: "Tushar Parab", status: "Completed", assignDate: "2024-10-17" },
  { id: 18, title: "Transport Assessment", assigneeName: "Vinod Redekar", status: "Pending", assignDate: "2024-10-16" },
  { id: 19, title: "Connectivity Study", assigneeName: "Vinod Redekar", status: "Pending", assignDate: "2024-10-22" },
  { id: 20, title: "Electricity Survey", assigneeName: "Abu Kazi", status: "Completed", assignDate: "2024-10-14" }
];

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [usingDummyData, setUsingDummyData] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [tasksRes, employeesRes] = await Promise.all([
          fetch(`${API_URL}/api/tasks`),
          fetch(`${API_URL}/api/employees`)
        ]);

        if (!tasksRes.ok || !employeesRes.ok) {
          throw new Error("Failed to fetch data");
        }

        const [tasksData, employeesData] = await Promise.all([
          tasksRes.json(),
          employeesRes.json()
        ]);

        setTasks(tasksData);
        setEmployees(employeesData);
      } catch (err) {
        console.warn("⚠️ API not available, using dummy data:", err.message);
        // Use dummy data as fallback
        setTasks(DUMMY_TASKS);
        setEmployees(DUMMY_EMPLOYEES);
        setUsingDummyData(true);
        setError(null); // Clear error since we have fallback data
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  // Process data for bar chart
  const chartData = useMemo(() => {
    if (!tasks.length || !employees.length) return [];

    // Filter by status
    let filteredTasks = selectedStatus === "All" 
      ? tasks 
      : tasks.filter(task => task.status === selectedStatus);

    // Filter by date range
    // If no date filter is set, show today's data by default
    if (!startDate && !endDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      console.log('No date filter - showing today\'s data:', today.toISOString().split('T')[0]);
      
      filteredTasks = filteredTasks.filter(task => {
        const taskDate = new Date(task.assignDate);
        taskDate.setHours(0, 0, 0, 0);
        return taskDate.getTime() === today.getTime();
      });
      
      console.log('Today\'s tasks:', filteredTasks.length);
    } else if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999); // Include the entire end date
      
      console.log('Date Filter - Start:', startDate, 'End:', endDate);
      console.log('Before date filter:', filteredTasks.length, 'tasks');
      
      filteredTasks = filteredTasks.filter(task => {
        const taskDate = new Date(task.assignDate);
        const inRange = taskDate >= start && taskDate <= end;
        if (!inRange) {
          console.log(`Task ${task.id} (${task.assignDate}) is outside range`);
        }
        return inRange;
      });
      
      console.log('After date filter:', filteredTasks.length, 'tasks');
    } else if (startDate) {
      const start = new Date(startDate);
      console.log('Date Filter - Start only:', startDate);
      filteredTasks = filteredTasks.filter(task => {
        const taskDate = new Date(task.assignDate);
        return taskDate >= start;
      });
    } else if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      console.log('Date Filter - End only:', endDate);
      filteredTasks = filteredTasks.filter(task => {
        const taskDate = new Date(task.assignDate);
        return taskDate <= end;
      });
    }

    console.log('Filtered tasks:', filteredTasks.length, 'out of', tasks.length);

    // Calculate employee statistics
    const employeeStats = employees.map(emp => {
      const empName = emp.empName || emp.emp_name || emp.name || 'Unknown Employee';
      const empId = emp.empId || emp.emp_id || emp.id || 'Unknown';
      
      const empTasks = filteredTasks.filter(task => {
        const taskEmpName = task.assigneeName || task.empName || task.emp_name || task.employee_name;
        return taskEmpName === empName;
      });
      
      // Count all tasks (not just completed)
      const totalTasks = empTasks.length;
      const completedTasks = empTasks.filter(task => task.status === "Completed").length;
      const inProgressTasks = empTasks.filter(task => task.status === "In Progress").length;
      const pendingTasks = empTasks.filter(task => task.status === "Pending").length;
      
      return {
        empId: empId,
        empName: empName,
        totalTasks: totalTasks,
        completedTasks: completedTasks,
        inProgressTasks: inProgressTasks,
        pendingTasks: pendingTasks
      };
    }).sort((a, b) => b.totalTasks - a.totalTasks);

    console.log('Dashboard Data:', { 
      tasksCount: tasks.length, 
      employeesCount: employees.length, 
      chartDataLength: employeeStats.length,
      employeeStats: employeeStats 
    });
    
    return employeeStats;
  }, [tasks, employees, selectedStatus, startDate, endDate]);

  // Calculate max value for chart scaling
  const maxValue = Math.max(...chartData.map(emp => emp.totalTasks), 1);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
  return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-lg font-semibold text-red-800 mb-2">Error Loading Dashboard</h2>
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 pb-4">
      {/* Dummy Data Banner */}
      {usingDummyData && (
        <div className="bg-yellow-50 border-b border-yellow-200 px-4 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-center gap-2">
            <span className="text-yellow-800">ℹ️</span>
            <p className="text-sm text-yellow-800">
              <strong>Demo Mode:</strong> Displaying sample data because the API is not available.
            </p>
          </div>
        </div>
      )}
      
      {/* Header & Filters - Compact */}
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          
          {/* Compact Filters */}
          <div className="flex items-center gap-4">
            {/* Status Filter */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-gray-600">Status:</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-blue-300 focus:border-blue-500 bg-white"
              >
                {STATUS_OPTIONS.map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>
            
            {/* Date Range Filter */}
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-gray-600">From:</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-blue-300 focus:border-blue-500"
              />
            </div>
            
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-gray-600">To:</label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="border border-gray-300 rounded px-2 py-1 text-xs focus:ring-1 focus:ring-blue-300 focus:border-blue-500"
              />
            </div>
            
            {/* Clear Button */}
            {(startDate || endDate || selectedStatus !== "All") && (
              <button
                onClick={() => {
                  setStartDate("");
                  setEndDate("");
                  setSelectedStatus("All");
                }}
                className="px-3 py-1 text-xs font-medium text-white bg-blue-600 rounded hover:bg-blue-700 transition-colors"
              >
                Clear
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Main Chart Card */}
      <div className="max-w-6xl mx-auto px-4 mb-4">
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6 text-center">Employee Work Overview</h2>
          
          {chartData.length > 0 ? (
            <div className="relative">
              {/* Chart Container */}
              <div className="h-64 flex items-end justify-center gap-4 px-8 overflow-x-auto">
                {chartData.map((emp, index) => {
                  const height = (emp.totalTasks / maxValue) * 100;
                  return (
                    <div key={emp.empId} className="flex flex-col items-center min-w-[60px]">
                      {/* Bar */}
                      <div className="relative w-12 mb-4">
                        <div 
                          className="bg-blue-600 rounded-t-lg transition-all duration-500 ease-out"
                          style={{ 
                            height: `${height}%`,
                            minHeight: emp.totalTasks > 0 ? '20px' : '0px'
                          }}
                        ></div>
                        {/* Value Label */}
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-sm font-medium text-gray-700">
                          {emp.totalTasks}
                        </div>
                      </div>
                      
                      {/* Employee Name */}
                      <div className="text-xs text-gray-600 text-center max-w-[80px] break-words">
                        {emp.empName}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Y-axis Labels */}
              <div className="absolute left-0 top-0 h-64 flex flex-col justify-between py-4">
                {[maxValue, Math.floor(maxValue * 0.75), Math.floor(maxValue * 0.5), Math.floor(maxValue * 0.25), 0].map((value, idx) => (
                  <div key={idx} className="text-sm text-gray-500 text-right pr-2">
                    {value}
                  </div>
                ))}
              </div>

              {/* Grid Lines */}
              <div className="absolute inset-0 pointer-events-none">
                {[100, 75, 50, 25, 0].map((percent, idx) => (
                  <div 
                    key={idx}
                    className="absolute w-full border-t border-gray-200"
                    style={{ 
                      bottom: `${percent}%`,
                      height: '1px'
                    }}
                  ></div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📊</div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">No Data Available</h3>
              <p className="text-gray-600">
                No tasks found for the selected filters.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Footer spacing */}
      <div className="h-8"></div>
    </div>
  );
}