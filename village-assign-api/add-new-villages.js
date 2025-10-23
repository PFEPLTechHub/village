const mysql = require('mysql2/promise');
require('dotenv').config();

const villages = [
  "Washala", "Virhe", "Palsunde", "Aine", "Nandgaon", "Medhe", "Rajewadi", "Shivali", "Koshimshet", "Dolhare",
  "Onde", "Zadapoli", "Pochade", "Waki", "Shil", "Kurze", "Hatane", "Moho Bk.", "Mhasaroli", "Shilshet",
  "Kev", "Nalshet", "Chandrapur", "Kaulale", "Shrirampur", "Pathardi", "Dongarwadi", "Chauk", "Zarwad Bk", "Vaviharsha",
  "Chilhar", "Pimpalgaon", "Dabhon", "Malwade", "Andhari", "Mangrul", "Akhada", "Kurlod", "Dhamanshet", "Bhuritek",
  "Botoshi", "Bhanapur", "Pik", "Shilottar", "Paste", "Baste", "Varsale", "Gargaon", "Ogada", "Mandava",
  "Parali", "Sayade", "Take Deogaon", "Met Yelyachi", "Wakadpada", "Pachaghar", "Kiniste", "Pachghar", "Dhudgaon", "Khodade",
  "Amale", "Kashti", "Tembhe", "Tilmal", "Mal", "Dapur", "Ajnup", "Karol", "Karegaon", "Vihigaon",
  "Shirol", "Walvihir", "Chinchale Khair", "Kashivali Tarf Alonde", "Sapane Bk.", "Pali", "Sapane Kh.", "Sonshiv", "Desai", "Gale",
  "Posheri", "Shele", "Dhapad", "Dhadhare", "Balivali", "Kasghar", "Balwandi", "Kalambholi", "Kalambhe", "Nishet",
  "Karanje", "Shevgedang", "Mhasurli", "Aptale", "Akhar", "Sakur", "Saturly", "Pegalwadi Tryambak", "Pahine", "Take Harsha",
  "Zarwad Kh", "Dahalewadi", "Aswaliharsha", "Kharoli", "Avhate", "Met Chandrachi", "Dapure", "Deogaon", "Met Humbhachi", "Vaitarna Nagar",
  "Pimpalas", "Sasane", "Khaire Tarf Wada", "Umrothe", "Yashwantnagar", "Vikramgad", "Khand", "Hanumantpada", "Sakhare", "Tembholi",
  "Man", "Deharje", "Jambhe", "Ambivali", "Devchole", "Sagaon", "Chinchawali", "Eksal", "Kusapur", "Kunde",
  "Tringalwadi", "Awal Khed", "Savaroli Kh.", "Belwad", "Aghai", "Vaghivali", "Dimbhe", "Vehlonde", "Alman", "Vilkos tarf Vada",
  "Ainshet", "Tuse", "Sonale Kh.", "Kapari", "Tilase", "Vadavali Tarf Sonale", "Pimparoli", "Moj", "Varai Kh.", "Chendavali",
  "Kuyalu", "Saras Ohol", "Gandhare", "Kone", "Susarwadi", "Patol", "Kothare", "Sarangpuri", "Sapagaon", "Khutghar",
  "Andad", "Borsheti Kh", "Hiv", "Pashane", "Shere", "Fugale", "Vashala Bk", "Saralambe", "Ras", "Arjunali",
  "Kasagaon", "Kawadas", "Shelwali (Khadabachi)", "Samrad", "Bhaluk", "Tembhurli", "Savaroli (So)", "Kanadi", "Vehloli Kh.", "Chikhalgaon",
  "Cherwali", "Kharivali", "Shirvanje", "Vachkole", "Sakurli", "Dehene", "Malad", "Mugaon", "Asnoli", "Babhale",
  "Nandval", "Gegaon", "Sheel", "Shelwali (Bangar)", "Kalgaon", "Bhakari", "Kumshet", "Chargaon", "Khadyachapada", "Nikhop",
  "Boriwali", "Kanhol", "Walhivale", "Mohaghar", "Malegaon", "Inde", "Manivali Kh.", "Ojiwale", "Mangaon", "Majgaon",
  "Kanharle", "Vidhe", "Udaldon", "Merdi", "Nyahadi", "Fangane", "Zadghar", "Vaishakhare", "Talvali Bargaon", "Vadgaon",
  "Shirpur", "Mharas", "Kedurli", "Ambegaon", "Khalbhonde", "Hinglud", "Ghatghar", "Savaroli", "Sawarkhand", "Galtare",
  "Kawale", "Igatpuri", "Veluk", "Pimpalpada", "Tanasa", "Abitghar", "Vedvahal", "Dighashi", "Saiwan", "Ambarje",
  "Guravali", "Chondhe Kh.", "Ambekhor", "Sogaon", "Dahivali", "Khanivare", "Shende", "Chandap", "Kochale", "Awadhan",
  "Sajan", "Alonde", "Kosbad", "Moho Kh.", "Vadapoli", "Amgaon", "Kumdal", "Pole", "Karalgaon", "Rampur",
  "Khoste", "Khidse", "Shivajinagar", "Zap", "Vadavali Tarf Gaon", "Alwand", "Kadivali", "Ambhai", "Suponde", "Kalamkhand",
  "Kanchad", "Kondhan", "Nandgaon T. Manor", "Ambhan", "Manor (CT)", "Takwahal", "Vilkos Tarf Konpati", "Sarshi", "Bilghar", "Varai Bk.",
  "Durves", "Ten", "Karanjpada", "Guhir", "Embur Airambi", "Nane", "Sange", "Gorhe", "Saware", "Kharivali Tarf Kohoj",
  "Apti", "Dhamani", "Jarandi", "Varaskol", "Golbhan", "Ghoti Budruk (CT)", "Takeghoti", "Taloshi", "Palheri", "Talegaon(Igatpuri (M Cl))",
  "Titoli", "Bortembhe", "Igatpuri (M Cl)", "Nandgaonsado", "Pimpri Sadroddin", "Umbravane", "Dand", "Vashala Kh", "Dahigaon", "Palshin",
  "Bendekon", "Ghanepada", "Fangul Gavhan", "Nare", "Met", "Khadi (N.V.)", "Kelthan", "Kalambhon", "Gorad", "Nimbavali",
  "Adne", "Bhinar", "Chambale", "Akaloli", "Ambode", "Usgaon", "Dakivali", "Ambadi", "Bhavse", "Taharpur",
  "Uchat", "Usar", "Bhavli Kh", "Waghyachiwadi (N.V.)", "Manwede", "Borli", "Ganeshpuri", "Bhiwali", "Vajreshwari", "Savaroli Tarf Dugad",
  "Shirvali", "Parol", "Mhaswal", "Jale", "Bersheti", "Nevare", "Mohili", "Kondhale", "Kukambhe", "Kalamgaon",
  "Lahe", "Pendhari", "Birwadi", "Adwan", "Pardevi", "Balayduri", "Girnare(Igatpuri (M Cl))", "Pise", "Kalyan-Dombivli (M Corp.)", "Konderi",
  "Sangode", "Nandkar", "Devrung", "Nadgaon (Lonad)", "Shei", "Nadgaon", "Ushid", "Raye", "Chinchavali", "Phalegaon",
  "Madh", "Nimbavli", "Ghosai", "Utane", "Ambivali Tarf Vasundri", "Vasundri", "Pachiware", "Shirgaon", "Lenad Kh.", "Lenad Bk.",
  "Shendrun Bk.", "Shendrun", "Thile", "Tembhare", "Bavghar", "Masavane", "Tembhare Bk.", "Chikhale", "Runde", "Mos",
  "Khutadi", "Tute", "Bamane", "Umbhrai", "Manivali Bk.", "Khaire", "Satgaon", "Narayangaon", "Bedisgaon", "Thakare Nagar",
  "Pawale", "Nadhai", "Sajai", "Shiravali", "Vehare", "Manivali Shirvali", "Kachakoli", "Khapari", "Balegaon", "Sayale",
  "Umaroli Bk.", "Khedale", "Talwali Tarf Ghorad", "Kudshet", "Karchonde", "Hedavali", "Nhave", "Shiroshi", "Chasole", "Sakadbav",
  "Jambhulwad", "Babare", "Ranvihir", "Kharade", "Chirad", "Ambe Tembhe", "Patgaon", "Salokh Tarf Waredi", "Male", "Ardhe",
  "Kalamb", "Ase", "Poshir", "Maniwali", "Mohghar", "Parhe", "Kandali", "Thune", "Padale", "Tulai",
  "Talekhal", "Uchale", "Narivali", "Jambhurde", "Dongar Nhave", "Ranjangaon", "Tokawade", "Manivali Tarf Khedul", "Bhadane", "Vandre",
  "Ozarli", "Manjare", "Chondhe Bk.", "Gandulwad", "Nashera", "Dhondmaryachimet", "Dapivali", "Jambhul", "Khandare", "Apate",
  "Kharangan", "Palsoli", "Nandgaon (So)", "Kalbhonde", "Roadvahal", "Talwade", "Borgaon", "Kanawe", "Kinhavali", "Vehloli Bk.",
  "Belwali", "Kambe", "Panchghar", "Sangam", "Julawani", "Lingayate", "Thune Bk.", "Waghivali", "Asole", "Mamnoli",
  "Kelni", "Chavare", "Poi", "Dahagaon", "Apati Tarf Chon", "Apati Tarf Barhe", "Vasant Shelvali", "Ambeshiv Kh", "Nehroli", "Vithobachegaon",
  "Alyani", "Chinchvali", "Bhagdal", "Dhakane", "Kothale", "Borsheti Bk.", "Vafe", "Jamunde", "Pimpalgaon Bhatata", "Gates Kh.",
  "Gates Bk.", "Kiravali", "Pethranjani", "Shirsad", "Ahurli", "Awali Dumala", "Kadachimet", "Khoch", "Potkhal", "Shelpada"
];

async function addVillages() {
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

    for (const villageName of villages) {
      try {
        const [result] = await connection.execute(
          `INSERT INTO village (village_name, villages_is_assigned) 
           VALUES (?, 0) 
           ON DUPLICATE KEY UPDATE village_name = village_name`,
          [villageName]
        );

        if (result.affectedRows > 0) {
          if (result.insertId) {
            console.log(`✅ Added: ${villageName}`);
            addedCount++;
          } else {
            console.log(`⏭️  Skipped (already exists): ${villageName}`);
            skippedCount++;
          }
        }
      } catch (err) {
        console.error(`❌ Error adding ${villageName}:`, err.message);
      }
    }

    console.log('\n📊 Summary:');
    console.log(`✅ Added: ${addedCount} villages`);
    console.log(`⏭️  Skipped: ${skippedCount} villages`);
    console.log(`📝 Total processed: ${villages.length} villages`);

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
addVillages();

