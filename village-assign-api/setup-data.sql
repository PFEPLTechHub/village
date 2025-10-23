-- Setup all data for village assignment system
-- Both emp_id and village_id are auto-increment, so we only insert names

USE village_assign;

-- Add employees (emp_id will auto-generate: 1, 2, 3)
INSERT INTO employee (emp_name) VALUES
('John Doe'),
('Jane Smith'),
('Bob Johnson');

-- Add all 115 villages (village_id will auto-generate: 1, 2, 3, ...)
INSERT INTO village (village_name, villages_is_assigned) VALUES
('Ambivali', 0), ('Vadapoli', 0), ('Amgaon', 0), ('Kumdal', 0), ('Pole', 0),
('Awadhan', 0), ('Sawarkhand', 0), ('Kosbad', 0), ('Karalgaon', 0), ('Khand', 0),
('Sajan', 0), ('Alonde', 0), ('Hanumantpada', 0), ('Sakhare', 0), ('Tembholi', 0),
('Jambhe', 0), ('Rampur', 0), ('Khoste', 0), ('Virhe', 0), ('Aine', 0),
('Medhe', 0), ('Khidse', 0), ('Shivajinagar', 0), ('Zap', 0), ('Vadavali Tarf Gaon', 0),
('Alwand', 0), ('Deogaon', 0), ('Met Humbhachi', 0), ('Washala', 0), ('Palsunde', 0),
('Nandgaon', 0), ('Rajewadi', 0), ('Shivali', 0), ('Koshimshet', 0), ('Dolhare', 0),
('Onde', 0), ('Zadapoli', 0), ('Pochade', 0), ('Waki', 0), ('Shil', 0),
('Kurze', 0), ('Hatane', 0), ('Moho Bk.', 0), ('Mhasaroli', 0), ('Shilshet', 0),
('Kev', 0), ('Nalshet', 0), ('Chandrapur', 0), ('Kaulale', 0), ('Shrirampur', 0),
('Pathardi', 0), ('Dongarwadi', 0), ('Chauk', 0), ('Zarwad Bk', 0), ('Vaviharsha', 0),
('Chilhar', 0), ('Pimpalgaon', 0), ('Dabhon', 0), ('Malwade', 0), ('Andhari', 0),
('Mangrul', 0), ('Akhada', 0), ('Kurlod', 0), ('Dhamanshet', 0), ('Bhuritek', 0),
('Botoshi', 0), ('Bhanapur', 0), ('Pik', 0), ('Shilottar', 0), ('Paste', 0),
('Baste', 0), ('Varsale', 0), ('Gargaon', 0), ('Ogada', 0), ('Mandava', 0),
('Parali', 0), ('Sayade', 0), ('Take Deogaon', 0), ('Met Yelyachi', 0), ('Wakadpada', 0),
('Pachaghar', 0), ('Kiniste', 0), ('Pachghar', 0), ('Dhudgaon', 0), ('Khodade', 0),
('Amale', 0), ('Kashti', 0), ('Tembhe', 0), ('Tilmal', 0), ('Mal', 0),
('Dapur', 0), ('Ajnup', 0), ('Karol', 0), ('Karegaon', 0), ('Vihigaon', 0),
('Shirol', 0), ('Walvihir', 0), ('Chinchale Khair', 0), ('Kashivali Tarf Alonde', 0), ('Sapane Bk.', 0),
('Pali', 0), ('Sapane Kh.', 0), ('Sonshiv', 0), ('Desai', 0), ('Gale', 0),
('Posheri', 0), ('Shele', 0), ('Dhapad', 0), ('Dhadhare', 0), ('Balivali', 0),
('Kasghar', 0), ('Balwandi', 0), ('Kalambholi', 0), ('Kalambhe', 0), ('Nishet', 0),
('Karanje', 0);

-- Show results
SELECT '✅ Setup Complete!' as Status;
SELECT COUNT(*) as 'Total Employees' FROM employee;
SELECT COUNT(*) as 'Total Villages' FROM village;

-- Show sample data
SELECT * FROM employee LIMIT 5;
SELECT * FROM village LIMIT 10;

