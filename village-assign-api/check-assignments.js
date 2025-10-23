const mysql = require('mysql2/promise');
require('dotenv').config();

async function checkAssignments() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'village_assign'
    });

    console.log('✅ Connected to MySQL database');

    // Check village_assign table
    const [assignments] = await connection.execute(
      `SELECT va.*, v.village_name, e.emp_name 
       FROM village_assign va 
       JOIN village v ON va.village_id = v.village_id 
       JOIN employee e ON va.emp_id = e.emp_id`
    );

    console.log('\n📋 Current Assignments:');
    if (assignments.length === 0) {
      console.log('  No assignments found');
    } else {
      assignments.forEach(assignment => {
        console.log(`  - ${assignment.village_name} → ${assignment.emp_name} (Status: ${assignment.status})`);
      });
    }

    // Check village assignment status
    const [villages] = await connection.execute(
      `SELECT village_id, village_name, villages_is_assigned 
       FROM village 
       WHERE villages_is_assigned = 1`
    );

    console.log('\n🏘️ Assigned Villages:');
    if (villages.length === 0) {
      console.log('  No villages marked as assigned');
    } else {
      villages.forEach(village => {
        console.log(`  - ${village.village_name} (ID: ${village.village_id})`);
      });
    }

    // Fix village assignment status
    if (assignments.length > 0 && villages.length === 0) {
      console.log('\n🔧 Fixing village assignment status...');
      
      // Get all villages that have active assignments
      const [activeVillages] = await connection.execute(
        `SELECT DISTINCT village_id FROM village_assign 
         WHERE status NOT IN ('Completed', 'Cancelled')`
      );

      for (const village of activeVillages) {
        await connection.execute(
          `UPDATE village SET villages_is_assigned = 1 WHERE village_id = ?`,
          [village.village_id]
        );
        console.log(`  ✅ Updated village ${village.village_id} to assigned`);
      }

      console.log(`\n✅ Fixed ${activeVillages.length} village assignment statuses`);
    }

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

checkAssignments();

