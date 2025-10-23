const mysql = require('mysql2/promise');
require('dotenv').config();

async function createTestTask() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'village_assign'
    });

    console.log('✅ Connected to MySQL database');

    // Create a test task assignment
    const [result] = await connection.execute(
      `INSERT INTO village_assign 
       (title, village_id, emp_id, assign_date, status, created_at, updated_at) 
       VALUES (?, ?, ?, NOW(), 'Pending', NOW(), NOW())`,
      ['Test Task', 584, 7] // Abitghar village, Abu Kazi employee
    );

    // Update village assignment status
    await connection.execute(
      "UPDATE village SET villages_is_assigned = 1 WHERE village_id = ?",
      [584]
    );

    console.log('✅ Created test task assignment');
    console.log('  - Village: Abitghar (ID: 584)');
    console.log('  - Employee: Abu Kazi (ID: 7)');
    console.log('  - Status: Pending');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

createTestTask();

