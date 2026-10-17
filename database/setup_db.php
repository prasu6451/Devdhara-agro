<?php
/**
 * Database Setup & Migration Script for DevDharaAgro
 * Initializes MySQL database, creates tables, and seeds initial data.
 * Also prepares fallback local JSON storage if MySQL is offline.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");

require_once __DIR__ . '/../backend/config/db.php';

$response = [
    "status" => "error",
    "message" => "",
    "details" => []
];

// Helper to seed local JSON files as fallback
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
                "image_url" => "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 2,
                "name" => "Natural Compost Fertilizer",
                "description" => "Premium multi-nutrient enriched organic compost. Boosts soil health and enhances crop growth naturally.",
                "category" => "Fertilizers",
                "price" => 280.00,
                "image_url" => "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=400",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 3,
                "name" => "Drip Irrigation Kit",
                "description" => "Complete modern drip irrigation set with pressure regulators, drippers, and micro tubes for water conservation.",
                "category" => "Equipment",
                "price" => 3500.00,
                "image_url" => "https://images.unsplash.com/photo-1463123081488-72993a2300e5?auto=format&fit=crop&q=80&w=400",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 4,
                "name" => "Organic Neem Pesticide",
                "description" => "100% cold-pressed neem oil concentrate. Eco-friendly solution to protect crops from bugs and insects.",
                "category" => "Pesticides",
                "price" => 650.00,
                "image_url" => "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 5,
                "name" => "Premium Green Millet",
                "description" => "Grade-A Bajra/Millet grains sourced from local organic fields. Highly nutritious.",
                "category" => "Grains",
                "price" => 120.00,
                "image_url" => "https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ],
            [
                "id" => 6,
                "name" => "Soil pH & Moisture Meter",
                "description" => "3-in-1 digital tester for soil pH, moisture levels, and sunlight exposure. Easy to use.",
                "category" => "Equipment",
                "price" => 850.00,
                "image_url" => "https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=400",
                "status" => "active",
                "created_at" => date("Y-m-d H:i:s")
            ]
        ];
        file_put_contents($productsFile, json_encode($initialProducts, JSON_PRETTY_PRINT));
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
                "timestamp" => date("Y-m-d H:i:s", strtotime("-2 hours"))
            ],
            [
                "id" => 2,
                "name" => "Sunita Verma",
                "email" => "sunita.v@example.com",
                "phone" => "+91 91234 56789",
                "message" => "Interested in purchasing the Drip Irrigation Kit for 2 acres of farmland. Do you provide installation guidance?",
                "status" => "read",
                "admin_notes" => "Sent technical pamphlet via email",
                "timestamp" => date("Y-m-d H:i:s", strtotime("-1 day"))
            ]
        ];
        file_put_contents($inquiriesFile, json_encode($initialInquiries, JSON_PRETTY_PRINT));
    }

    // Seed admin_users.json if missing
    $adminUsersFile = $dataDir . '/admin_users.json';
    if (!file_exists($adminUsersFile)) {
        $initialAdmins = [
            [
                "id" => 1,
                "username" => "admin",
                "email" => "admin@devdharaagro.com",
                "password_hash" => '$2y$12$zoFKyHNKokYkTDNtyJXeveNksjcm3GMHHWAplY1/9gKRy3.HPS6fa', // admin123
                "role" => "superadmin",
                "created_at" => date("Y-m-d H:i:s")
            ]
        ];
        file_put_contents($adminUsersFile, json_encode($initialAdmins, JSON_PRETTY_PRINT));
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
                "password_hash" => '$2y$12$zoFKyHNKokYkTDNtyJXeveNksjcm3GMHHWAplY1/9gKRy3.HPS6fa', // user123
                "address" => "Farmhouse No. 12, Green Valley",
                "city" => "Jaipur",
                "state" => "Rajasthan",
                "pincode" => "302001",
                "created_at" => date("Y-m-d H:i:s")
            ]
        ];
        file_put_contents($usersFile, json_encode($initialUsers, JSON_PRETTY_PRINT));
    }
}

// Always seed JSON storage first
seedLocalJsonStorage();

try {
    // 1. Connect without database selected first to allow database creation
    $dsn = "mysql:host=" . DB_HOST . ";port=" . DB_PORT . ";charset=utf8mb4";
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC
    ];
    $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);

    // 2. Create Database
    $pdo->exec("CREATE DATABASE IF NOT EXISTS `" . DB_NAME . "` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;");
    $pdo->exec("USE `" . DB_NAME . "`;");

    $response['details'][] = "Database '" . DB_NAME . "' verified/created.";

    // 3. Load & Run Schema SQL file
    $schemaSql = file_get_contents(__DIR__ . '/schema.sql');
    
    // Execute SQL script
    $pdo->exec($schemaSql);
    $response['details'][] = "Tables (admin_users, products, inquiries) created/updated successfully.";

    $response['status'] = "success";
    $response['message'] = "Database setup completed successfully!";
    $response['mysql_connected'] = true;

} catch (Exception $e) {
    $response['status'] = "partial_success";
    $response['mysql_connected'] = false;
    $response['message'] = "MySQL connection failed (" . $e->getMessage() . "). JSON fallback storage initialized successfully.";
    $response['details'][] = "JSON storage ready in backend/data/";
}

echo json_encode($response, JSON_PRETTY_PRINT);
