# MySQL Integration Setup Guide

Your application is now connected to MySQL! Follow these steps to get everything running.

## 🚀 Quick Start

### Step 1: Setup MySQL Database

1. **Import the database schema:**
   ```bash
   mysql -u root -p < village-assign-api/database-setup.sql
   ```
   
   Or manually run the SQL commands in your MySQL client from `village-assign-api/database-setup.sql`

### Step 2: Configure API

1. **Create `.env` file** in the `village-assign-api` folder:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_mysql_password
   DB_NAME=village_assign
   DB_PORT=3306
   ```

2. **Replace `your_mysql_password`** with your actual MySQL password

### Step 3: Start the API Server

```bash
cd village-assign-api
npm start
```

You should see:
```
✅ MySQL connected successfully
🚀 API listening on http://localhost:5000
```

### Step 4: Start the Frontend

Open a new terminal:

```bash
npm run dev
```

### Step 5: Test It Out!

1. Open your browser to the frontend URL (usually `http://localhost:5173`)
2. Navigate to "Assign Task" page
3. The dropdowns should now show employees and villages from your MySQL database!

## 📊 Database Tables

### employee
- `emp_id` (VARCHAR) - Employee ID
- `emp_name` (VARCHAR) - Employee name
- `created_at` (TIMESTAMP)

### village
- `village_id` (VARCHAR) - Village ID
- `village_name` (VARCHAR) - Village name
- `villages_is_assigned` (TINYINT) - Assignment status (0 or 1)
- `created_at` (TIMESTAMP)

### village_assign
- `village_assign_id` (INT) - Auto-increment ID
- `title` (VARCHAR) - Task title
- `village_id` (VARCHAR) - Foreign key to village
- `emp_id` (VARCHAR) - Foreign key to employee
- `assign_date` (DATETIME) - Assignment date
- `remarks` (TEXT) - Optional remarks
- `status` (VARCHAR) - Task status (pending, in_progress, completed)
- `created_at` (TIMESTAMP)
- `updated_at` (TIMESTAMP)

## 🔧 API Endpoints

### Employee Management
- `GET /api/employees` - Get all employees

### Village Management
- `GET /api/villages` - Get all villages

### Task Assignment
- `POST /api/tasks/create` - Create new task assignment(s)
- `GET /api/tasks` - Get all task assignments
- `GET /api/tasks/employee/:empId` - Get tasks for specific employee
- `PATCH /api/tasks/:id/status` - Update task status

## ✅ What Changed

1. **Backend (`village-assign-api/server.js`)**:
   - Added MySQL connection pool using `mysql2`
   - Created API endpoints to fetch employees and villages from database
   - Task creation now inserts records into `village_assign` table
   - Automatically updates `villages_is_assigned` status when assigning tasks

2. **Frontend (`src/pages/AssignTask.jsx`)**:
   - Removed demo/mock data
   - Added `useEffect` hook to fetch real data from API on component mount
   - Added loading state with spinner
   - Removed demo mode - now always uses API
   - Removed due date and description fields as requested

## 🐛 Troubleshooting

### API won't start
- Check if MySQL is running: `mysql --version`
- Verify `.env` file exists in `village-assign-api` folder
- Check MySQL credentials are correct

### Frontend shows "Failed to load data"
- Make sure API server is running on port 5000
- Check browser console for specific error messages
- Try accessing `http://localhost:5000/api/health` directly

### Empty dropdowns
- Check if data exists in database: `SELECT * FROM employee;`
- Check API responses: `curl http://localhost:5000/api/employees`

## 📝 Adding Your Own Data

To add employees:
```sql
INSERT INTO employee (emp_id, emp_name) VALUES ('emp4', 'Your Name');
```

To add villages:
```sql
INSERT INTO village (village_id, village_name) VALUES ('Village_10', 'New Village');
```

The frontend will automatically fetch and display the new data!

## 🎯 Next Steps

Consider adding:
- Authentication/authorization
- Employee management page
- Village management page
- Task status tracking dashboard
- Task history and reporting
- Bulk import/export functionality

