// Quick setup - Add employees and villages
require("dotenv").config();
const mysql = require("mysql2/promise");

async function quickSetup() {
  console.log("🚀 Quick Database Setup\n");

  const config = {
    host: process.env.DB_HOST || "localhost",
    user: process.env.DB_USER || "root",
    password: process.env.DB_PASSWORD || "",
    database: process.env.DB_NAME || "village_assign",
    port: process.env.DB_PORT || 3306,
  };

  let connection;

  try {
    connection = await mysql.createConnection(config);
    console.log("✅ Connected to MySQL\n");

    // Add employees
    console.log("📝 Adding employees...");
    const employees = [
      { id: 'emp1', name: 'John Doe' },
      { id: 'emp2', name: 'Jane Smith' },
      { id: 'emp3', name: 'Bob Johnson' }
    ];

    for (const emp of employees) {
      try {
        await connection.query(
          "INSERT INTO employee (emp_id, emp_name) VALUES (?, ?) ON DUPLICATE KEY UPDATE emp_name = VALUES(emp_name)",
          [emp.id, emp.name]
        );
        console.log(`  ✅ ${emp.name}`);
      } catch (err) {
        console.log(`  ⏭️  ${emp.name} (already exists)`);
      }
    }

    // Add villages
    console.log("\n🏘️  Adding villages...");
    const villages = [
      "Ambivali", "Vadapoli", "Amgaon", "Kumdal", "Pole", "Awadhan", "Sawarkhand", "Kosbad",
      "Karalgaon", "Khand", "Sajan", "Alonde", "Hanumantpada", "Sakhare", "Tembholi", "Jambhe",
      "Rampur", "Khoste", "Virhe", "Aine", "Medhe", "Khidse", "Shivajinagar", "Zap",
      "Vadavali Tarf Gaon", "Alwand", "Deogaon", "Met Humbhachi", "Washala", "Palsunde",
      "Nandgaon", "Rajewadi", "Shivali", "Koshimshet", "Dolhare", "Onde", "Zadapoli", "Pochade",
      "Waki", "Shil", "Kurze", "Hatane", "Moho Bk.", "Mhasaroli", "Shilshet", "Kev", "Nalshet",
      "Chandrapur", "Kaulale", "Shrirampur", "Pathardi", "Dongarwadi", "Chauk", "Zarwad Bk",
      "Vaviharsha", "Chilhar", "Pimpalgaon", "Dabhon", "Malwade", "Andhari", "Mangrul", "Akhada",
      "Kurlod", "Dhamanshet", "Bhuritek", "Botoshi", "Bhanapur", "Pik", "Shilottar", "Paste",
      "Baste", "Varsale", "Gargaon", "Ogada", "Mandava", "Parali", "Sayade", "Take Deogaon",
      "Met Yelyachi", "Wakadpada", "Pachaghar", "Kiniste", "Pachghar", "Dhudgaon", "Khodade",
      "Amale", "Kashti", "Tembhe", "Tilmal", "Mal", "Dapur", "Ajnup", "Karol", "Karegaon",
      "Vihigaon", "Shirol", "Walvihir", "Chinchale Khair", "Kashivali Tarf Alonde", "Sapane Bk.",
      "Pali", "Sapane Kh.", "Sonshiv", "Desai", "Gale", "Posheri", "Shele", "Dhapad", "Dhadhare",
      "Balivali", "Kasghar", "Balwandi", "Kalambholi", "Kalambhe", "Nishet", "Karanje"
    ];

    let added = 0;
    let skipped = 0;

    for (const villageName of villages) {
      try {
        await connection.query(
          "INSERT INTO village (village_name, villages_is_assigned) VALUES (?, 0)",
          [villageName]
        );
        added++;
        if (added <= 5 || added % 20 === 0) {
          console.log(`  ✅ ${villageName}`);
        }
      } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
          skipped++;
        } else {
          console.error(`  ❌ Error: ${villageName} - ${err.message}`);
        }
      }
    }

    console.log(`\n📊 Summary:`);
    const [empCount] = await connection.query("SELECT COUNT(*) as count FROM employee");
    const [villageCount] = await connection.query("SELECT COUNT(*) as count FROM village");
    
    console.log(`  👥 Employees in database: ${empCount[0].count}`);
    console.log(`  🏘️  Villages in database: ${villageCount[0].count}`);
    console.log(`  ✅ Added: ${added} new villages`);
    console.log(`  ⏭️  Skipped: ${skipped} existing villages`);
    
    console.log("\n✅ Setup complete! You can now:");
    console.log("  1. Make sure API server is running (npm start)");
    console.log("  2. Start your frontend (npm run dev)");
    console.log("  3. Go to Assign Task page\n");

  } catch (err) {
    console.error("\n❌ Error:", err.message);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

quickSetup();


