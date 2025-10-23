const mysql = require('mysql2/promise');
require('dotenv').config();

// Employee name corrections
const nameCorrections = [
  { old: "imad Kazi", new: "Imad Kazi" },
  { old: "Azhr Khan", new: "Azhar Khan" }
];

async function fixEmployeeNames() {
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

    let updatedCount = 0;

    for (const correction of nameCorrections) {
      try {
        // Check if the old name exists
        const [existing] = await connection.execute(
          `SELECT emp_id FROM employee WHERE emp_name = ?`,
          [correction.old]
        );

        if (existing.length > 0) {
          // Update the name
          await connection.execute(
            `UPDATE employee SET emp_name = ? WHERE emp_name = ?`,
            [correction.new, correction.old]
          );
          
          console.log(`✅ Updated: "${correction.old}" → "${correction.new}"`);
          updatedCount++;
        } else {
          console.log(`⏭️  Not found: "${correction.old}"`);
        }
      } catch (err) {
        console.error(`❌ Error updating ${correction.old}:`, err.message);
      }
    }

    console.log('\n📊 Summary:');
    console.log(`✅ Updated: ${updatedCount} employee names`);
    console.log(`📝 Total corrections: ${nameCorrections.length}`);

    // Show final employee list
    console.log('\n📋 Final Employee List:');
    const [employees] = await connection.execute(
      `SELECT emp_id, emp_name FROM employee ORDER BY emp_name`
    );
    
    employees.forEach(emp => {
      console.log(`  - ${emp.emp_id}: ${emp.emp_name}`);
    });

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
fixEmployeeNames();

