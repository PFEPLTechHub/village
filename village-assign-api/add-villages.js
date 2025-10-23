// add-villages.js
// Script to add all villages to the database
require("dotenv").config();
const mysql = require("mysql2/promise");

const villages = [
  "Ambivali",
  "Vadapoli",
  "Amgaon",
  "Kumdal",
  "Pole",
  "Awadhan",
  "Sawarkhand",
  "Kosbad",
  "Karalgaon",
  "Khand",
  "Sajan",
  "Alonde",
  "Hanumantpada",
  "Sakhare",
  "Tembholi",
  "Jambhe",
  "Rampur",
  "Khoste",
  "Virhe",
  "Aine",
  "Medhe",
  "Khidse",
  "Shivajinagar",
  "Zap",
  "Vadavali Tarf Gaon",
  "Alwand",
  "Deogaon",
  "Met Humbhachi",
  "Washala",
  "Palsunde",
  "Nandgaon",
  "Rajewadi",
  "Shivali",
  "Koshimshet",
  "Dolhare",
  "Onde",
  "Zadapoli",
  "Pochade",
  "Waki",
  "Shil",
  "Kurze",
  "Hatane",
  "Moho Bk.",
  "Mhasaroli",
  "Shilshet",
  "Kev",
  "Nalshet",
  "Chandrapur",
  "Kaulale",
  "Shrirampur",
  "Pathardi",
  "Dongarwadi",
  "Chauk",
  "Zarwad Bk",
  "Vaviharsha",
  "Chilhar",
  "Pimpalgaon",
  "Dabhon",
  "Malwade",
  "Andhari",
  "Mangrul",
  "Akhada",
  "Kurlod",
  "Dhamanshet",
  "Bhuritek",
  "Botoshi",
  "Bhanapur",
  "Pik",
  "Shilottar",
  "Paste",
  "Baste",
  "Varsale",
  "Gargaon",
  "Ogada",
  "Mandava",
  "Parali",
  "Sayade",
  "Take Deogaon",
  "Met Yelyachi",
  "Wakadpada",
  "Pachaghar",
  "Kiniste",
  "Pachghar",
  "Dhudgaon",
  "Khodade",
  "Amale",
  "Kashti",
  "Tembhe",
  "Tilmal",
  "Mal",
  "Dapur",
  "Ajnup",
  "Karol",
  "Karegaon",
  "Vihigaon",
  "Shirol",
  "Walvihir",
  "Chinchale Khair",
  "Kashivali Tarf Alonde",
  "Sapane Bk.",
  "Pali",
  "Sapane Kh.",
  "Sonshiv",
  "Desai",
  "Gale",
  "Posheri",
  "Shele",
  "Dhapad",
  "Dhadhare",
  "Balivali",
  "Kasghar",
  "Balwandi",
  "Kalambholi",
  "Kalambhe",
  "Nishet",
  "Karanje"
];

// Note: village_id is auto-increment in the database, we don't need to generate it

async function addVillages() {
  console.log("🏘️  Adding villages to database...\n");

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

    let added = 0;
    let skipped = 0;

    for (const villageName of villages) {
      try {
        await connection.query(
          "INSERT INTO village (village_name, villages_is_assigned) VALUES (?, 0)",
          [villageName]
        );
        console.log(`✅ Added: ${villageName}`);
        added++;
      } catch (err) {
        if (err.code === "ER_DUP_ENTRY") {
          console.log(`⏭️  Skipped (exists): ${villageName}`);
          skipped++;
        } else {
          console.error(`❌ Error adding ${villageName}:`, err.message);
        }
      }
    }

    console.log(`\n📊 Summary:`);
    console.log(`   ✅ Added: ${added} villages`);
    console.log(`   ⏭️  Skipped: ${skipped} villages`);
    console.log(`   📝 Total in list: ${villages.length} villages`);

    // Show total count in database
    const [result] = await connection.query("SELECT COUNT(*) as total FROM village");
    console.log(`   💾 Total in database: ${result[0].total} villages\n`);

    console.log("✅ Done! Villages have been added successfully.\n");

  } catch (err) {
    console.error("\n❌ Error:", err.message);
    console.error("\nPlease check:");
    console.error("  1. MySQL server is running");
    console.error("  2. .env file exists with correct credentials");
    console.error("  3. Database 'village_assign' exists");
    console.error("  4. Table 'village' has been created\n");
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

addVillages();

