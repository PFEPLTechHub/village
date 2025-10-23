-- Village Assignment Database Setup Script
-- Run this script in your MySQL client to create the database and tables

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
  FOREIGN KEY (village_id) REFERENCES village(village_id) ON DELETE CASCADE,
  FOREIGN KEY (emp_id) REFERENCES employee(emp_id) ON DELETE CASCADE
);

-- Insert sample employees
INSERT INTO employee (emp_id, emp_name) VALUES
('emp1', 'John Doe'),
('emp2', 'Jane Smith'),
('emp3', 'Bob Johnson')
ON DUPLICATE KEY UPDATE emp_name = VALUES(emp_name);

-- Insert sample villages
INSERT INTO village (village_id, village_name, villages_is_assigned) VALUES
('Village_1', 'Village 1', 0),
('Village_2', 'Village 2', 0),
('Village_3', 'Village 3', 0),
('Village_9', 'Village 9', 0)
ON DUPLICATE KEY UPDATE village_name = VALUES(village_name);

-- Display confirmation
SELECT 'Database setup completed successfully!' AS Status;
SELECT COUNT(*) AS 'Total Employees' FROM employee;
SELECT COUNT(*) AS 'Total Villages' FROM village;

