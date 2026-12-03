<?php
/**
 * Database Setup & Migration Script for DevDharaAgro
 * Initializes MySQL database, creates tables, and seeds initial data.
 * Also prepares fallback local JSON storage if MySQL is offline.
 */

require_once __DIR__ . '/../backend/config/db.php';

/**
 * Helper to seed local JSON files as fallback
 */
function seedLocalJsonStorage() {
    $dataDir = __DIR__ . '/../backend/data';
    if (!file_exists($dataDir)) {
        mkdir($dataDir, 0777, true);
    }

    // Seed products.json if missing
    $productsFile = $dataDir . '/products.json';
    if (!file_exists($productsFile)) {
        $initialProducts = [
            [
                "id" => 1,
                "name" => "Organic Wheat Seeds",
                "description" => "High-yielding, certified organic wheat seeds processed using native farming methods. Ideal for organic farming.",
                "category" => "Seeds",
                "price" => 450.00,
                "image_url" => "images/prod-wheat-seeds.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 2,
                "name" => "Natural Compost Fertilizer",
                "description" => "Premium multi-nutrient enriched organic compost. Boosts soil health and enhances crop growth naturally.",
                "category" => "Fertilizers",
                "price" => 280.00,
                "image_url" => "images/prod-compost.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 3,
                "name" => "Drip Irrigation Kit",
                "description" => "Complete modern drip irrigation set with pressure regulators, drippers, and micro tubes for water conservation.",
                "category" => "Equipment",
                "price" => 3500.00,
                "image_url" => "images/prod-drip-irrigation.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 4,
                "name" => "Organic Neem Pesticide",
                "description" => "100% cold-pressed neem oil concentrate. Eco-friendly solution to protect crops from bugs and insects.",
                "category" => "Pesticides",
                "price" => 650.00,
                "image_url" => "images/prod-neem-pesticide.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 5,
                "name" => "Premium Green Millet",
                "description" => "Grade-A Bajra/Millet grains sourced from local organic fields. Highly nutritious.",
                "category" => "Grains",
                "price" => 120.00,
                "image_url" => "images/prod-green-millet.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 6,
                "name" => "Soil pH & Moisture Meter",
                "description" => "3-in-1 digital tester for soil pH, moisture levels, and sunlight exposure. Easy to use.",
                "category" => "Equipment",
                "price" => 850.00,
                "image_url" => "images/prod-soil-meter.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 7,
                "name" => "Fresh Ginger",
                "description" => "Farm-fresh, aromatic Indian ginger rhizomes harvested directly from Northeast India. Rich in natural oil and pungent flavor.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-fresh-ginger.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 8,
                "name" => "Fresh Turmeric (Local & Lakadong)",
                "description" => "Freshly harvested raw turmeric rhizomes available in Local and GI-tagged high-curcumin Lakadong varieties.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-fresh-turmeric.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 9,
                "name" => "Dried Ginger",
                "description" => "Sun-dried whole Indian ginger (Sonth) with strong aroma and long shelf life, ideal for spices, Ayurveda, and wholesale supply.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-dried-ginger.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 10,
                "name" => "Dried Turmeric (Finger, Powder & Chips) - Local & Lakadong",
                "description" => "Premium dried turmeric available as whole fingers, finely milled powder, and dehydrated chips in both Local and high-curcumin Lakadong grades.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-dried-turmeric.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 11,
                "name" => "Large Cardamom",
                "description" => "Authentic Himalayan & Northeast Indian black cardamom (Badi Elaichi) pods with deep smoky aroma and bold essential oil content.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-large-cardamom.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 12,
                "name" => "Dry Chillies",
                "description" => "Sun-cured fiery red Indian dry chillies known for rich natural color, crisp texture, and authentic spice heat.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-dry-chillies.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 13,
                "name" => "Black Pepper",
                "description" => "Bold, sun-dried Indian black peppercorns (Kali Mirch) with high piperine content and sharp, earthy aroma.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-black-pepper.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 14,
                "name" => "Mustard Seeds",
                "description" => "Cleaned, oil-rich Indian mustard seeds (Sarson / Rai) sourced from local farms for cold-pressed oil extraction and culinary use.",
                "category" => "Seeds",
                "price" => null,
                "image_url" => "images/prod-mustard-seeds.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 15,
                "name" => "Star Anise",
                "description" => "Whole eight-pointed aromatic Indian star anise (Chakri Phool) prized for masala blends, teas, and essential oils.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-star-anise.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 16,
                "name" => "Cinnamon (Unpolished, Polished, Double Polished & Powder)",
                "description" => "Aromatic Indian cinnamon bark (Dalchini) offered in unpolished, polished, double-polished quills, and finely ground powder.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-cinnamon.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 17,
                "name" => "Sesame",
                "description" => "High-purity Indian sesame seeds (Til) with rich nutty flavor and high natural oil yield for food and oil mills.",
                "category" => "Seeds",
                "price" => null,
                "image_url" => "images/prod-sesame.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 18,
                "name" => "Rice",
                "description" => "Premium farm-sourced Indian rice varieties including aromatic Joha and traditional Assam rice, cleanly milled and graded.",
                "category" => "Grains",
                "price" => null,
                "image_url" => "images/prod-rice.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 19,
                "name" => "Black Rice",
                "description" => "Nutrient-dense Northeast Indian Black Rice (Chak-Hao) rich in antioxidants, anthocyanins, and natural nutty fragrance.",
                "category" => "Grains",
                "price" => null,
                "image_url" => "images/prod-black-rice.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 20,
                "name" => "Broom Grass",
                "description" => "Natural hill-grown Northeast Indian broom grass (Phool Jhadu / Thysanolaena maxima) dried and bundled for commercial supply.",
                "category" => "Natural Produce",
                "price" => null,
                "image_url" => "images/prod-broom-grass.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 21,
                "name" => "Bamboo",
                "description" => "Sustainably harvested Assam bamboo culms ideal for eco-construction, furniture, handicrafts, and agricultural fencing.",
                "category" => "Natural Produce",
                "price" => null,
                "image_url" => "images/prod-bamboo.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 22,
                "name" => "King Chilli (Fresh, Powder & Dry)",
                "description" => "Authentic GI-tagged Northeast Indian Bhut Jolokia (King Chilli) available fresh, smoke-dried, and finely ground powder.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-king-chilli.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 23,
                "name" => "Long Pepper",
                "description" => "Traditional Indian long pepper (Pipli / Piper longum) spikes prized in Ayurvedic formulations and authentic spice blends.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-long-pepper.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 24,
                "name" => "Bay Leaf",
                "description" => "Hand-picked aromatic Indian bay leaves (Tejpatta / Cinnamomum tamala) sun-dried to lock in natural essential oils.",
                "category" => "Spices",
                "price" => null,
                "image_url" => "images/prod-bay-leaf.jpg",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ]
        ];
        file_put_contents($productsFile, json_encode($initialProducts, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    // Seed machinery.json if missing
    $machineryFile = $dataDir . '/machinery.json';
    if (!file_exists($machineryFile)) {
        $initialMachinery = [
            [
                "id" => 1,
                "name" => "DevDhara Smart Drone Sprayer",
                "badge" => "Best Seller",
                "description" => "Autonomous precision drone with 16L payload tank. Ideal for liquid foliar fertilizer and neem spray over 25 acres/day.",
                "rent_price" => 2500.00,
                "buy_price" => 180000.00,
                "image_url" => "images/mach-drone-sprayer.jpg",
                "status" => "active"
            ],
            [
                "id" => 2,
                "name" => "DevDhara Compact Tractor (45 HP)",
                "badge" => "Heavy Duty",
                "description" => "High torque fuel-efficient 4WD engine with exceptional wetland traction. Multi-speed PTO for rotavator and trolley.",
                "rent_price" => 4000.00,
                "buy_price" => 450000.00,
                "image_url" => "images/mach-compact-tractor.jpg",
                "status" => "active"
            ],
            [
                "id" => 3,
                "name" => "DevDhara Combined Paddy Harvester",
                "badge" => "High Tech",
                "description" => "High speed harvesting, threshing, and cleaning mechanism. Minimizes grain loss below 1.5% with rubber track mud mobility.",
                "rent_price" => 6000.00,
                "buy_price" => 720000.00,
                "image_url" => "images/mach-paddy-harvester.jpg",
                "status" => "active"
            ],
            [
                "id" => 4,
                "name" => "DevDhara Power Rotary Tiller",
                "badge" => "Efficient",
                "description" => "Hardened boron steel blades for pulverizing stubborn clods and incorporating organic green manure into seed beds.",
                "rent_price" => 1500.00,
                "buy_price" => 65000.00,
                "image_url" => "images/mach-rotary-tiller.jpg",
                "status" => "active"
            ],
            [
                "id" => 5,
                "name" => "DevDhara Laser Land Leveler",
                "badge" => "Water Saver",
                "description" => "Millimeter-accurate laser grade transmitter and hydraulic scraper. Reduces irrigation water usage by 25-30% across flat fields.",
                "rent_price" => 3000.00,
                "buy_price" => 320000.00,
                "image_url" => "images/mach-laser-leveler.jpg",
                "status" => "active"
            ],
            [
                "id" => 6,
                "name" => "Automatic Drip Line Layer",
                "badge" => "Irrigation Tech",
                "description" => "High speed mechanical lateral tube dispenser with simultaneous mulch film laying and bed forming for horticulture.",
                "rent_price" => 2000.00,
                "buy_price" => 140000.00,
                "image_url" => "images/mach-drip-layer.jpg",
                "status" => "active"
            ]
        ];
        file_put_contents($machineryFile, json_encode($initialMachinery, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    // Seed inquiries.json if missing
    $inquiriesFile = $dataDir . '/inquiries.json';
    if (!file_exists($inquiriesFile)) {
        $initialInquiries = [
            [
                "id" => 1,
                "name" => "Ramesh Patel",
                "email" => "ramesh.patel@example.com",
                "phone" => "+91 98765 43210",
                "message" => "Hello, I want to order 50kg of Organic Wheat Seeds for the upcoming Rabi season. Please share bulk discount details.",
                "status" => "new",
                "admin_notes" => "Pending bulk quote response",
                "created_at" => date("Y-m-d H:i:s", strtotime("-2 hours"))
            ],
            [
                "id" => 2,
                "name" => "Sunita Verma",
                "email" => "sunita.v@example.com",
                "phone" => "+91 91234 56789",
                "message" => "Interested in purchasing the Drip Irrigation Kit for 2 acres of farmland. Do you provide installation guidance?",
                "status" => "read",
                "admin_notes" => "Sent technical pamphlet via email",
                "created_at" => date("Y-m-d H:i:s", strtotime("-1 day"))
            ]
        ];
        file_put_contents($inquiriesFile, json_encode($initialInquiries, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    // Seed admin_users.json if missing
    $adminUsersFile = $dataDir . '/admin_users.json';
    if (!file_exists($adminUsersFile)) {
        $initialAdmins = [
            [
                "id" => 1,
                "username" => "admin",
                "email" => "admin@devdharaagro.com",
                "password_hash" => '$2y$10$TFXl6VEMrsT3xuZzNktdXOPhycE4aEE1R8zxhG//OfIXbToM3APTG',
                "role" => "superadmin",
                "created_at" => date("Y-m-d H:i:s")
            ]
        ];
        file_put_contents($adminUsersFile, json_encode($initialAdmins, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }

    // Seed users.json if missing
    $usersFile = $dataDir . '/users.json';
    if (!file_exists($usersFile)) {
        $initialUsers = [
            [
                "id" => 1,
                "full_name" => "John Doe",
                "email" => "john@example.com",
                "phone" => "+91 98765 43210",
                "password_hash" => '$2y$10$XhYzbIoCbSumzGzRBnmhOOI/KigatUo5lXpegxRFZgiQQG.RtkUC.', // user123
                "address" => "Farmhouse No. 12, Green Valley",
                "city" => "Jaipur",
                "state" => "Rajasthan",
                "pincode" => "302001",
                "created_at" => date("Y-m-d H:i:s")
            ]
        ];
        file_put_contents($usersFile, json_encode($initialUsers, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    }
}

/**
 * Execute database schema migration and fallback JSON seeding.
 * Returns structured status array.
 */
function runDevDharaDatabaseSetup() {
    $response = [
        "status" => "error",
        "message" => "",
        "details" => []
    ];

    // Always seed JSON storage first
    seedLocalJsonStorage();
    $response['details'][] = "Fallback JSON storage verified in backend/data/.";

    try {
        // 1. Connect without database selected first to allow database creation
        $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";charset=utf8mb4";
        $options = [
            PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
        ];
        $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);

        // 2. Create Database
        $pdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;");
        $pdo->exec("USE `" . DB_NAME . "`;");

        $response['details'][] = "Database '" . DB_NAME . "' verified/created.";

        // 3. Load & Run Schema SQL file
        $schemaSql = file_get_contents(__DIR__ . '/schema.sql');
        $pdo->exec($schemaSql);
        $response['details'][] = "Tables (admin_users, users, products, machinery, inquiries) created/updated successfully.";

        $response['status'] = "success";
        $response['message'] = "Database setup completed successfully!";
        $response['mysql_connected'] = true;

    } catch (Exception $e) {
        $response['status'] = "partial_success";
        $response['mysql_connected'] = false;
        $response['message'] = "MySQL connection failed (" . $e->getMessage() . "). JSON fallback storage initialized successfully.";
        $response['details'][] = "JSON storage ready in backend/data/";
    }

    return $response;
}

// Run directly only when invoked from CLI or direct execution (not when included by admin_setup_db.php)
if (!defined('DEVDHARA_INCLUDED_SETUP')) {
    if (php_sapi_name() !== 'cli') {
        header("Access-Control-Allow-Origin: *");
        header("Content-Type: application/json; charset=UTF-8");
    }
    echo json_encode(runDevDharaDatabaseSetup(), JSON_PRETTY_PRINT);
}
