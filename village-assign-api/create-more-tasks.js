const mysql = require('mysql2/promise');
require('dotenv').config();

async function createMoreTasks() {
  let connection;
  
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'village_assign'
    });

    console.log('✅ Connected to MySQL database');

    // First, clear existing tasks
    await connection.execute('DELETE FROM village_assign');
    await connection.execute('UPDATE village SET villages_is_assigned = 0');
    console.log('🧹 Cleared existing tasks\n');

    // Get today's date
    const today = new Date();
    const formatDate = (date) => date.toISOString().split('T')[0];
    
    // Create dates relative to today
    const getDate = (daysAgo) => {
      const date = new Date(today);
      date.setDate(date.getDate() - daysAgo);
      return formatDate(date);
    };

    // Create multiple test tasks with dates around today
    const testTasks = [
      // Abu Kazi (emp_id: 7) - 5 completed tasks
      { title: 'Georeference Survey', villageId: 584, empId: 7, status: 'Completed', date: getDate(0) }, // Today
      { title: 'Land Assessment', villageId: 669, empId: 7, status: 'Completed', date: getDate(1) }, // Yesterday
      { title: 'Property Mapping', villageId: 702, empId: 7, status: 'Completed', date: getDate(2) },
      { title: 'Boundary Survey', villageId: 483, empId: 7, status: 'Completed', date: getDate(3) },
      { title: 'Electricity Survey', villageId: 853, empId: 7, status: 'Completed', date: getDate(0) }, // Today
      
      // Azhar Khan (emp_id: 8) - 4 completed tasks
      { title: 'Village Inspection', villageId: 584, empId: 8, status: 'Completed', date: getDate(0) }, // Today
      { title: 'Road Assessment', villageId: 669, empId: 8, status: 'Completed', date: getDate(1) },
      { title: 'Water Source Survey', villageId: 702, empId: 8, status: 'Completed', date: getDate(4) },
      { title: 'Transport Assessment', villageId: 483, empId: 8, status: 'Completed', date: getDate(2) },
      
      // Imad Kazi (emp_id: 9) - 3 completed, 1 in progress
      { title: 'Infrastructure Check', villageId: 853, empId: 9, status: 'Completed', date: getDate(0) }, // Today
      { title: 'Environmental Study', villageId: 584, empId: 9, status: 'Completed', date: getDate(1) },
      { title: 'Soil Analysis', villageId: 669, empId: 9, status: 'Completed', date: getDate(2) },
      { title: 'Crop Assessment', villageId: 702, empId: 9, status: 'In Progress', date: getDate(0) }, // Today
      
      // Mayuri Jadhav (emp_id: 10) - 2 completed, 1 pending
      { title: 'Irrigation Survey', villageId: 483, empId: 10, status: 'Completed', date: getDate(0) }, // Today
      { title: 'Agricultural Report', villageId: 853, empId: 10, status: 'Completed', date: getDate(3) },
      { title: 'Housing Survey', villageId: 584, empId: 10, status: 'Pending', date: getDate(0) }, // Today
      
      // Samarth Chalse (emp_id: 11) - 2 completed
      { title: 'Population Census', villageId: 669, empId: 11, status: 'Completed', date: getDate(1) },
      { title: 'Health Facility Check', villageId: 702, empId: 11, status: 'Completed', date: getDate(2) },
      
      // Nikita Chaware (emp_id: 12) - 1 completed, 1 in progress
      { title: 'Education Survey', villageId: 483, empId: 12, status: 'Completed', date: getDate(0) }, // Today
      { title: 'Connectivity Study', villageId: 853, empId: 12, status: 'In Progress', date: getDate(1) },
      
      // Tushar Parab (emp_id: 13) - 2 completed
      { title: 'Power Distribution', villageId: 584, empId: 13, status: 'Completed', date: getDate(3) },
      { title: 'Grid Assessment', villageId: 669, empId: 13, status: 'Completed', date: getDate(1) },
      
      // Vinod Redekar (emp_id: 14) - 1 completed, 1 pending
      { title: 'Waste Management', villageId: 702, empId: 14, status: 'Completed', date: getDate(2) },
      { title: 'Sanitation Check', villageId: 483, empId: 14, status: 'Pending', date: getDate(0) }, // Today
    ];

    for (const task of testTasks) {
      // Insert task
      await connection.execute(
        `INSERT INTO village_assign 
         (title, village_id, emp_id, assign_date, status, created_at, updated_at) 
         VALUES (?, ?, ?, ?, ?, NOW(), NOW())`,
        [task.title, task.villageId, task.empId, task.date, task.status]
      );

      // Update village assignment status
      await connection.execute(
        "UPDATE village SET villages_is_assigned = 1 WHERE village_id = ?",
        [task.villageId]
      );

      console.log(`✅ Created: ${task.title} - Employee ${task.empId} - ${task.status} - ${task.date}`);
    }

    console.log(`\n🎉 Created ${testTasks.length} test tasks!`);

  } catch (err) {
    console.error('❌ Error:', err.message);
  } finally {
    if (connection) {
      await connection.end();
      console.log('🔌 Database connection closed');
    }
  }
}

createMoreTasks();

