// test-connection.js
// Simple script to test MySQL connection
require("dotenv").config();
const mysql = require("mysql2/promise");

async function testConnection() {
  console.log("🔍 Testing MySQL connection...\n");
  
  const config = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "village_assign",
    port: process.env.DB_PORT || 3306,
  };

  console.log("Configuration:");
  console.log(`  Host: ${config.host}`);
  console.log(`  Port: ${config.port}`);
  console.log(`  User: ${config.user}`);
  console.log(`  Database: ${config.database}`);
  console.log(`  Password: ${config.password ? "***" : "(empty)"}\n`);

  try {
    // Test connection
    const connection = await mysql.createConnection(config);
    console.log("✅ Connection successful!\n");

    // Test employee table
    const [employees] = await connection.query("SELECT COUNT(*) as count FROM employee");
    console.log(`📊 Employee table: ${employees[0].count} records`);

    // Test village table
    const [villages] = await connection.query("SELECT COUNT(*) as count FROM village");
    console.log(`📊 Village table: ${villages[0].count} records`);

    // Test village_assign table
    const [assignments] = await connection.query("SELECT COUNT(*) as count FROM village_assign");
    console.log(`📊 Village assign table: ${assignments[0].count} records\n`);

    // Show sample data
    console.log("Sample Employees:");
    const [empSample] = await connection.query("SELECT emp_id, emp_name FROM employee LIMIT 3");
    empSample.forEach(emp => console.log(`  - ${emp.emp_id}: ${emp.emp_name}`));

    console.log("\nSample Villages:");
    const [villageSample] = await connection.query("SELECT village_id, village_name FROM village LIMIT 3");
    villageSample.forEach(v => console.log(`  - ${v.village_id}: ${v.village_name}`));

    await connection.end();
    console.log("\n✅ All tests passed! Your database is ready.");
    console.log("You can now run: npm start\n");
    
  } catch (err) {
    console.error("\n❌ Connection failed!");
    console.error("Error:", err.message);
    console.error("\nPlease check:");
    console.error("  1. MySQL server is running");
    console.error("  2. .env file exists with correct credentials");
    console.error("  3. Database 'village_assign' exists");
    console.error("  4. Tables have been created (run database-setup.sql)\n");
    process.exit(1);
  }
}

testConnection();

