// Check current database schema
require("dotenv").config();
const mysql = require("mysql2/promise");

async function checkSchema() {
  const config = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "village_assign",
    port: process.env.DB_PORT || 3306,
  };

  try {
    const connection = await mysql.createConnection(config);
    console.log("✅ Connected to MySQL\n");

    // Check village table schema
    const [columns] = await connection.query("DESCRIBE village");
    console.log("📊 Village table structure:");
    console.table(columns);

    await connection.end();
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

checkSchema();


