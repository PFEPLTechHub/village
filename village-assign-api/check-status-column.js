// Check status column length
require("dotenv").config();
const mysql = require("mysql2/promise");

async function checkColumn() {
  const config = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "village_assign",
    port: process.env.DB_PORT || 3306,
  };

  try {
    const connection = await mysql.createConnection(config);
    console.log("✅ Connected\n");

    const [columns] = await connection.query("DESCRIBE village_assign");
    const statusColumn = columns.find(c => c.Field === 'status');
    
    console.log("📊 Status column info:");
    console.log(statusColumn);

    await connection.end();
  } catch (err) {
    console.error("❌ Error:", err.message);
  }
}

checkColumn();


