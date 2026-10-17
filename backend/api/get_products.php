<?php
/**
 * GET Products API Endpoint
 * Returns a list of agricultural products as JSON.
 * Gracefully falls back to mock data if the database is not set up.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/db.php';

// Mock products to fall back on if the database connection fails or is empty
$mockProducts = [
    [
        "id" => 1,
        "name" => "Organic Wheat Seeds (Mock)",
        "description" => "High-yielding, certified organic wheat seeds processed using native farming methods. Ideal for organic farming.",
        "category" => "Seeds",
        "price" => 450.00,
        "image_url" => "https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400"
    ],
    [
        "id" => 2,
        "name" => "Natural Compost Fertilizer (Mock)",
        "description" => "Premium multi-nutrient enriched organic compost. Boosts soil health and enhances crop growth naturally.",
        "category" => "Fertilizers",
        "price" => 280.00,
        "image_url" => "https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=400"
    ],
    [
        "id" => 3,
        "name" => "Drip Irrigation Kit (Mock)",
        "description" => "Complete modern drip irrigation set with pressure regulators, drippers, and micro tubes for water conservation.",
        "category" => "Equipment",
        "price" => 3500.00,
        "image_url" => "https://images.unsplash.com/photo-1463123081488-72993a2300e5?auto=format&fit=crop&q=80&w=400"
    ],
    [
        "id" => 4,
        "name" => "Organic Neem Pesticide (Mock)",
        "description" => "100% cold-pressed neem oil concentrate. Eco-friendly solution to protect crops from bugs and insects.",
        "category" => "Pesticides",
        "price" => 650.00,
        "image_url" => "https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400"
    ]
];

try {
    $db = getDBConnection();
    
    $query = "SELECT id, name, description, category, price, image_url FROM products ORDER BY id DESC";
    $stmt = $db->prepare($query);
    $stmt->execute();
    
    $products = $stmt->fetchAll();

    // Normalize price: cast to float, treat 0 as null (price not set)
    $products = array_map(function($p) {
        $p['price'] = ($p['price'] !== null && floatval($p['price']) > 0) ? floatval($p['price']) : null;
        return $p;
    }, $products);

    if (count($products) > 0) {
        echo json_encode([
            "status" => "success",
            "source" => "database",
            "data" => $products
        ]);
    } else {
        // Database works but is empty, let's return mock products
        echo json_encode([
            "status" => "success",
            "source" => "mock (empty db)",
            "data" => $mockProducts
        ]);
    }
} catch (Exception $e) {
    // Database connection failed or query failed. Fall back to mock data.
    echo json_encode([
        "status" => "success",
        "source" => "mock (database offline)",
        "message" => "Database connection failed. Serving mock data.",
        "error_details" => $e->getMessage(),
        "data" => $mockProducts
    ]);
}
