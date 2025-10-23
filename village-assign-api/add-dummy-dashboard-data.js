const mysql = require('mysql2/promise');
require('dotenv').config();

async function addDummyData() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'village_assign'
    });

    console.log('✅ Connected to MySQL database');

    // Clear existing tasks first
    await connection.execute('DELETE FROM village_assign');
    await connection.execute('UPDATE village SET villages_is_assigned = 0');

    console.log('🧹 Cleared existing tasks');

    // Create dummy tasks with different dates and statuses
    const dummyTasks = [
      // Abu Kazi (ID: 7) - 3 completed tasks
      { title: 'Georeference Survey', villageId: 584, empId: 7, status: 'Completed', assignDate: '2024-10-15' },
      { title: 'Land Assessment', villageId: 669, empId: 7, status: 'Completed', assignDate: '2024-10-16' },
      { title: 'Property Mapping', villageId: 702, empId: 7, status: 'Completed', assignDate: '2024-10-17' },
      
      // Azhar Khan (ID: 8) - 2 completed, 1 in progress
      { title: 'Boundary Survey', villageId: 483, empId: 8, status: 'Completed', assignDate: '2024-10-14' },
      { title: 'Village Inspection', villageId: 853, empId: 8, status: 'Completed', assignDate: '2024-10-18' },
      { title: 'Road Assessment', villageId: 584, empId: 8, status: 'In Progress', assignDate: '2024-10-19' },
      
      // Imad Kazi (ID: 9) - 1 completed, 2 pending
      { title: 'Water Source Survey', villageId: 669, empId: 9, status: 'Completed', assignDate: '2024-10-13' },
      { title: 'Infrastructure Check', villageId: 702, empId: 9, status: 'Pending', assignDate: '2024-10-20' },
      { title: 'Environmental Study', villageId: 483, empId: 9, status: 'Pending', assignDate: '2024-10-21' },
      
      // Mayuri Jadhav (ID: 10) - 4 completed tasks
      { title: 'Soil Analysis', villageId: 853, empId: 10, status: 'Completed', assignDate: '2024-10-12' },
      { title: 'Crop Assessment', villageId: 584, empId: 10, status: 'Completed', assignDate: '2024-10-14' },
      { title: 'Irrigation Survey', villageId: 669, empId: 10, status: 'Completed', assignDate: '2024-10-16' },
      { title: 'Agricultural Report', villageId: 702, empId: 10, status: 'Completed', assignDate: '2024-10-18' },
      
      // Samarth Chalse (ID: 11) - 1 completed, 1 in progress
      { title: 'Housing Survey', villageId: 483, empId: 11, status: 'Completed', assignDate: '2024-10-15' },
      { title: 'Population Census', villageId: 853, empId: 11, status: 'In Progress', assignDate: '2024-10-20' },
      
      // Nikita Chaware (ID: 12) - 2 completed tasks
      { title: 'Health Facility Check', villageId: 584, empId: 12, status: 'Completed', assignDate: '2024-10-13' },
      { title: 'Education Survey', villageId: 669, empId: 12, status: 'Completed', assignDate: '2024-10-17' },
      
      // Tushar Parab (ID: 13) - 1 completed, 1 pending
      { title: 'Transport Assessment', villageId: 702, empId: 13, status: 'Completed', assignDate: '2024-10-16' },
      { title: 'Connectivity Study', villageId: 483, empId: 13, status: 'Pending', assignDate: '2024-10-22' },
      
      // Vinod Redekar (ID: 14) - 3 completed tasks
      { title: 'Electricity Survey', villageId: 853, empId: 14, status: 'Completed', assignDate: '2024-10-14' },
      { title: 'Power Distribution', villageId: 584, empId: 14, status: 'Completed', assignDate: '2024-10-17' },
      { title: 'Grid Assessment', villageId: 669, empId: 14, status: 'Completed', assignDate: '2024-10-19' }
    ];

    console.log(`📝 Creating ${dummyTasks.length} dummy tasks...`);

    for (const task of dummyTasks) {
      // Insert task
      await connection.execute(
        `INSERT INTO village_assign 
         (title, village_id, emp_id, assign_date, status, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
        [task.title, task.villageId, task.empId, task.assignDate, task.status]
      );

      // Update village assignment status
      await connection.execute(
        "UPDATE village SET villages_is_assigned = 1 WHERE village_id = ?",
        [task.villageId]
      );

      console.log(`✅ Created: ${task.title} - ${task.status} - ${task.assignDate}`);
    }

    console.log(`\n🎉 Successfully created ${dummyTasks.length} dummy tasks!`);
    console.log('\n📊 Task Distribution:');
    console.log('  - Abu Kazi: 3 completed');
    console.log('  - Azhar Khan: 2 completed, 1 in progress');
    console.log('  - Imad Kazi: 1 completed, 2 pending');
    console.log('  - Mayuri Jadhav: 4 completed');
    console.log('  - Samarth Chalse: 1 completed, 1 in progress');
    console.log('  - Nikita Chaware: 2 completed');
    console.log('  - Tushar Parab: 1 completed, 1 pending');
    console.log('  - Vinod Redekar: 3 completed');

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

addDummyData();

