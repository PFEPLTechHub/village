const mysql = require('mysql2/promise');
require('dotenv').config();

const employees = [
  "Abu Kazi",
  "Azhr Khan", 
  "imad Kazi",
  "Mayuri Jadhav",
  "Samarth Chalse",
  "Nikita Chaware",
  "Tushar Parab",
  "Vinod Redekar"
];

async function addEmployees() {
  let connection;
  
  try {
    // Create connection
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'village_assign'
    });

    console.log('✅ Connected to MySQL database');

    let addedCount = 0;
    let skippedCount = 0;

    for (const empName of employees) {
      try {
        // Check if employee already exists by name
        const [existing] = await connection.execute(
          `SELECT emp_id FROM employee WHERE emp_name = ?`,
          [empName]
        );

        if (existing.length > 0) {
          console.log(`⏭️  Skipped (already exists): ${empName}`);
          skippedCount++;
        } else {
          const [result] = await connection.execute(
            `INSERT INTO employee (emp_name) VALUES (?)`,
            [empName]
          );
          
          if (result.affectedRows > 0) {
            console.log(`✅ Added: ${empName} (ID: ${result.insertId})`);
            addedCount++;
          }
        }
      } catch (err) {
        console.error(`❌ Error adding ${empName}:`, err.message);
      }
    }

    console.log('\n📊 Summary:');
    console.log(`✅ Added: ${addedCount} employees`);
    console.log(`⏭️  Skipped: ${skippedCount} employees`);
    console.log(`📝 Total processed: ${employees.length} employees`);

  } catch (err) {
    console.error('❌ Database connection failed:', err.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

// Run the script
addEmployees();

