# Village Assignment API - MySQL Setup Guide

## Prerequisites
- MySQL Server installed and running
- Node.js and npm installed

## Database Setup

### 1. Create the Database and Tables

Run the following SQL commands in your MySQL client:

```sql
-- Create database
CREATE DATABASE IF NOT EXISTS village_assign;
USE village_assign;

-- Create employee table
CREATE TABLE IF NOT EXISTS employee (
  emp_id VARCHAR(50) PRIMARY KEY,
  emp_name VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create village table
CREATE TABLE IF NOT EXISTS village (
  village_id VARCHAR(50) PRIMARY KEY,
  village_name VARCHAR(255) NOT NULL,
  villages_is_assigned TINYINT(1) DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create village_assign table
CREATE TABLE IF NOT EXISTS village_assign (
  village_assign_id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  village_id VARCHAR(50) NOT NULL,
  emp_id VARCHAR(50) NOT NULL,
  assign_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  remarks TEXT,
  status VARCHAR(50) DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (village_id) REFERENCES village(village_id),
  FOREIGN KEY (emp_id) REFERENCES employee(emp_id)
);
```

### 2. Insert Sample Data (Optional)

```sql
-- Insert sample employees
INSERT INTO employee (emp_id, emp_name) VALUES
('emp1', 'John Doe'),
('emp2', 'Jane Smith'),
('emp3', 'Bob Johnson');

-- Insert sample villages
INSERT INTO village (village_id, village_name, villages_is_assigned) VALUES
('Village_1', 'Village 1', 0),
('Village_2', 'Village 2', 0),
('Village_3', 'Village 3', 0),
('Village_9', 'Village 9', 0);
```

## API Configuration

### 3. Create .env File

Create a `.env` file in the `village-assign-api` directory with the following content:

```env
PORT=5000

# MySQL Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password_here
DB_NAME=village_assign
DB_PORT=3306
```

**Important:** Replace `your_mysql_password_here` with your actual MySQL password.

### 4. Install Dependencies

```bash
cd village-assign-api
npm install
```

### 5. Start the API Server

```bash
node server.js
```

You should see:
```
✅ MySQL connected successfully
🚀 API listening on http://localhost:5000
```

## API Endpoints

### Get All Employees
```
GET /api/employees
```

### Get All Villages
```
GET /api/villages
```

### Create Task Assignment
```
POST /api/tasks/create
Content-Type: application/json

{
  "title": "Georeference Survey",
  "villages": ["Village_1", "Village_2"],
  "assignee": "emp1"
}
```

### Get All Tasks
```
GET /api/tasks
```

### Get Tasks by Employee
```
GET /api/tasks/employee/:empId
```

### Update Task Status
```
PATCH /api/tasks/:id/status
Content-Type: application/json

{
  "status": "completed"
}
```

## Testing the Connection

1. Make sure MySQL is running
2. Start the API server: `node server.js`
3. Open your browser to `http://localhost:5000/api/health`
4. You should see: `{"ok":true,"ts":"2025-10-17T..."}`

## Troubleshooting

### Connection Refused
- Check if MySQL is running: `mysql --version`
- Verify MySQL port (default 3306)
- Check credentials in `.env` file

### Authentication Failed
- Verify MySQL username and password
- Check if user has privileges: `GRANT ALL PRIVILEGES ON village_assign.* TO 'root'@'localhost';`

### Database Not Found
- Make sure you created the database: `CREATE DATABASE village_assign;`

## Frontend Setup

The React frontend is already configured to connect to the API. Just make sure:
1. The API server is running on port 5000
2. Start the frontend: `npm run dev`
3. Navigate to the Assign Task page

The frontend will automatically fetch employees and villages from your MySQL database!

