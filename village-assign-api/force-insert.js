// Force insert data into database
require("dotenv").config();
const mysql = require("mysql2/promise");

async function forceInsert() {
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
    console.log("✅ Connected to MySQL");
    console.log(`📍 Database: ${config.database}\n`);

    // Check current counts
    const [empBefore] = await connection.query("SELECT COUNT(*) as count FROM employee");
    const [villageBefore] = await connection.query("SELECT COUNT(*) as count FROM village");
    console.log("BEFORE:");
    console.log(`  Employees: ${empBefore[0].count}`);
    console.log(`  Villages: ${villageBefore[0].count}\n`);

    // Insert employees
    console.log("📝 Inserting employees...");
    const employees = ['John Doe', 'Jane Smith', 'Bob Johnson'];
    for (const name of employees) {
      try {
        await connection.query("INSERT INTO employee (emp_name) VALUES (?)", [name]);
        console.log(`  ✅ ${name}`);
      } catch (err) {
        console.log(`  ❌ ${name}: ${err.message}`);
      }
    }

    // Insert villages
    console.log("\n🏘️  Inserting villages...");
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

    let addedCount = 0;
    for (const name of villages) {
      try {
        await connection.query("INSERT INTO village (village_name, villages_is_assigned) VALUES (?, 0)", [name]);
        addedCount++;
        if (addedCount <= 5 || addedCount % 20 === 0 || addedCount === villages.length) {
          console.log(`  ✅ Added ${addedCount} villages... (${name})`);
        }
      } catch (err) {
        console.log(`  ❌ ${name}: ${err.message}`);
      }
    }

    // Check final counts
    const [empAfter] = await connection.query("SELECT COUNT(*) as count FROM employee");
    const [villageAfter] = await connection.query("SELECT COUNT(*) as count FROM village");
    console.log("\n✅ AFTER:");
    console.log(`  Employees: ${empAfter[0].count}`);
    console.log(`  Villages: ${villageAfter[0].count}\n`);

    // Show sample data
    console.log("Sample Employees:");
    const [empSample] = await connection.query("SELECT * FROM employee LIMIT 3");
    empSample.forEach(e => console.log(`  ID: ${e.emp_id}, Name: ${e.emp_name}`));

    console.log("\nSample Villages:");
    const [villageSample] = await connection.query("SELECT * FROM village LIMIT 5");
    villageSample.forEach(v => console.log(`  ID: ${v.village_id}, Name: ${v.village_name}, Assigned: ${v.villages_is_assigned}`));

    console.log("\n🎉 Done! Now refresh your frontend page.\n");

    await connection.end();
  } catch (err) {
    console.error("\n❌ Error:", err.message);
    if (connection) await connection.end();
  }
}

forceInsert();


