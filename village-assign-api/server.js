// server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");

const app = express();
app.use(cors());
app.use(express.json());

// MySQL connection pool
const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "village_assign",
  port: process.env.DB_PORT || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

// Test database connection
pool.getConnection()
  .then(connection => {
    console.log("✅ MySQL connected successfully");
    connection.release();
  })
  .catch(err => {
    console.error("❌ MySQL connection failed:", err.message);
  });

// Health check route
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, ts: new Date().toISOString() });
});

// Get all employees
app.get("/api/employees", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT emp_id as id, emp_name as name FROM employee ORDER BY emp_name"
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching employees:", err);
    res.status(500).json({ error: "Failed to fetch employees" });
  }
});

// Get all villages
app.get("/api/villages", async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT village_id as id, village_name as name, villages_is_assigned as isAssigned FROM village ORDER BY village_name"
    );
    // Ensure isAssigned is a number (0 or 1)
    const villages = rows.map(v => ({
      ...v,
      isAssigned: v.isAssigned ? 1 : 0
    }));
    res.json(villages);
  } catch (err) {
    console.error("Error fetching villages:", err);
    res.status(500).json({ error: "Failed to fetch villages" });
  }
});

// Create a new task assignment
app.post("/api/tasks/create", async (req, res) => {
  const { title, villages, assignee } = req.body;

  // Validation
  if (!title || !villages || villages.length === 0 || !assignee) {
    return res.status(400).json({ 
      error: "Missing required fields: title, villages, assignee" 
    });
  }

  const connection = await pool.getConnection();
  
  try {
    await connection.beginTransaction();

    // Insert a task for each village
    const insertPromises = villages.map(async (villageId) => {
      const [result] = await connection.query(
        `INSERT INTO village_assign 
         (title, village_id, emp_id, assign_date, status, created_at, updated_at) 
         VALUES (?, ?, ?, NOW(), 'Completed', NOW(), NOW())`,
        [title, villageId, assignee]
      );

      // Update village assignment status
      await connection.query(
        "UPDATE village SET villages_is_assigned = 1 WHERE village_id = ?",
        [villageId]
      );

      return result;
    });

    await Promise.all(insertPromises);
    await connection.commit();

    res.json({ 
      success: true, 
      message: `Task assigned to ${villages.length} village(s)`,
      count: villages.length
    });
  } catch (err) {
    await connection.rollback();
    console.error("Error creating task assignment:", err);
    res.status(500).json({ error: "Failed to create task assignment" });
  } finally {
    connection.release();
  }
});

// Get all task assignments (optional - for dashboard)
app.get("/api/tasks", async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT 
        va.village_assign_id as id,
        va.title,
        va.assign_date as assignDate,
        va.remarks as description,
        va.status,
        va.emp_id as empId,
        va.village_id as villageId,
        e.emp_name as assigneeName,
        v.village_name as villageName
       FROM village_assign va
       LEFT JOIN employee e ON va.emp_id = e.emp_id
       LEFT JOIN village v ON va.village_id = v.village_id
       ORDER BY va.created_at DESC`
    );
    
    // Group by task ID and aggregate villages
    const tasksMap = new Map();
    rows.forEach(row => {
      if (!tasksMap.has(row.id)) {
        tasksMap.set(row.id, {
          id: row.id,
          title: row.title,
          work: [row.villageName],
          assignDate: row.assignDate ? row.assignDate.toISOString().split('T')[0] : null,
          description: row.description || '',
          status: row.status || 'Pending',
          empId: row.empId,
          assigneeName: row.assigneeName
        });
      } else {
        // Same task ID, different village
        const task = tasksMap.get(row.id);
        if (!task.work.includes(row.villageName)) {
          task.work.push(row.villageName);
        }
      }
    });
    
    res.json(Array.from(tasksMap.values()));
  } catch (err) {
    console.error("Error fetching tasks:", err);
    res.status(500).json({ error: "Failed to fetch tasks" });
  }
});

// Get tasks by employee
app.get("/api/tasks/employee/:empId", async (req, res) => {
  try {
    const { empId } = req.params;
    const [rows] = await pool.query(
      `SELECT 
        va.village_assign_id,
        va.title,
        va.assign_date,
        va.remarks,
        va.status,
        va.created_at,
        va.updated_at,
        v.village_name
       FROM village_assign va
       LEFT JOIN village v ON va.village_id = v.village_id
       WHERE va.emp_id = ?
       ORDER BY va.created_at DESC`,
      [empId]
    );
    res.json(rows);
  } catch (err) {
    console.error("Error fetching employee tasks:", err);
    res.status(500).json({ error: "Failed to fetch employee tasks" });
  }
});

// Update task (remarks and status)
app.patch("/api/tasks/:id", async (req, res) => {
  const { id } = req.params;
  const { status, description } = req.body;

  console.log(`[PATCH /api/tasks/${id}] Received:`, { status, description });

  let connection;

  try {
    connection = await pool.getConnection();
    await connection.beginTransaction();

    // Build update query
    const updates = [];
    const params = [];

    if (status !== undefined) {
      updates.push("status = ?");
      params.push(status);
    }

    if (description !== undefined) {
      updates.push("remarks = ?");
      params.push(description);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No fields to update" });
    }

    updates.push("updated_at = NOW()");
    params.push(id);

    // Update task
    await connection.query(
      `UPDATE village_assign SET ${updates.join(", ")} WHERE village_assign_id = ?`,
      params
    );

    // If status is 'Completed', check if village should be unassigned
    if (status === 'Completed') {
      // Get the village_id for this task
      const [task] = await connection.query(
        "SELECT village_id FROM village_assign WHERE village_assign_id = ?",
        [id]
      );

      if (task.length > 0) {
        const villageId = task[0].village_id;

        // Check if there are any other active tasks for this village
        const [activeTasks] = await connection.query(
          "SELECT COUNT(*) as count FROM village_assign WHERE village_id = ? AND status NOT IN ('Completed', 'Cancelled')",
          [villageId]
        );

        // If no active tasks, set villages_is_assigned = 0
        if (activeTasks[0].count === 0) {
          await connection.query(
            "UPDATE village SET villages_is_assigned = 0 WHERE village_id = ?",
            [villageId]
          );
        }
      }
    }

    await connection.commit();
    console.log(`[PATCH /api/tasks/${id}] ✅ Success`);
    res.json({ success: true, message: "Task updated successfully" });
  } catch (err) {
    if (connection) {
      await connection.rollback();
    }
    console.error(`[PATCH /api/tasks/${id}] ❌ Error:`, err.message);
    console.error("Full error:", err);
    res.status(500).json({ error: "Failed to update task", details: err.message });
  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// Manually update village assignment status
app.patch("/api/villages/:id/status", async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  if (status === undefined || (status !== 0 && status !== 1)) {
    return res.status(400).json({ error: "Status must be 0 or 1" });
  }

  try {
    await pool.query(
      "UPDATE village SET villages_is_assigned = ? WHERE village_id = ?",
      [status, id]
    );
    res.json({ success: true, message: `Village status updated to ${status}` });
  } catch (err) {
    console.error("Error updating village status:", err);
    res.status(500).json({ error: "Failed to update village status" });
  }
});

// Refresh all village assignment statuses based on active tasks
app.post("/api/villages/refresh-status", async (req, res) => {
  try {
    // First, reset all villages to unassigned
    await pool.query("UPDATE village SET villages_is_assigned = 0");

    // Then set to assigned if there are active tasks
    await pool.query(`
      UPDATE village v
      SET villages_is_assigned = 1
      WHERE EXISTS (
        SELECT 1 FROM village_assign va
        WHERE va.village_id = v.village_id
        AND va.status NOT IN ('completed', 'cancelled')
      )
    `);

    res.json({ success: true, message: "Village statuses refreshed" });
  } catch (err) {
    console.error("Error refreshing village statuses:", err);
    res.status(500).json({ error: "Failed to refresh village statuses" });
  }
});

// Global error logging
process.on("unhandledRejection", (err) => {
  console.error("UNHANDLED REJECTION:", err);
});
process.on("uncaughtException", (err) => {
  console.error("UNCAUGHT EXCEPTION:", err);
});

const port = Number(process.env.PORT || 3360);
app.listen(port, () => {
  console.log(`🚀 API listening on http://localhost:${port}`);
});
