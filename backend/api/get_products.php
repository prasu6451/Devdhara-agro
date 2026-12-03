<?php
/**
 * GET Products API Endpoint
 * Returns active agricultural products as JSON.
 * Uses MySQL database first, then backend/data/products.json, then built-in defaults.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/db.php';

$jsonFile = __DIR__ . '/../data/products.json';

// Built-in defaults used only if both DB and JSON fallback are unavailable
$defaultProducts = [
    [
        "id" => 1,
        "name" => "Organic Wheat Seeds",
        "description" => "High-yielding, certified organic wheat seeds processed using native farming methods. Ideal for organic farming.",
        "category" => "Seeds",
        "price" => 450.00,
        "image_url" => "images/prod-wheat-seeds.jpg"
    ],
    [
        "id" => 2,
        "name" => "Natural Compost Fertilizer",
        "description" => "Premium multi-nutrient enriched organic compost. Boosts soil health and enhances crop growth naturally.",
        "category" => "Fertilizers",
        "price" => 280.00,
        "image_url" => "images/prod-compost.jpg"
    ],
    [
        "id" => 3,
        "name" => "Drip Irrigation Kit",
        "description" => "Complete modern drip irrigation set with pressure regulators, drippers, and micro tubes for water conservation.",
        "category" => "Equipment",
        "price" => 3500.00,
        "image_url" => "images/prod-drip-irrigation.jpg"
    ],
    [
        "id" => 4,
        "name" => "Organic Neem Pesticide",
        "description" => "100% cold-pressed neem oil concentrate. Eco-friendly solution to protect crops from bugs and insects.",
        "category" => "Pesticides",
        "price" => 650.00,
        "image_url" => "images/prod-neem-pesticide.jpg"
    ]
];

function normalizeProducts($list) {
    return array_values(array_map(function($p) {
        $p['price'] = ($p['price'] !== null && floatval($p['price']) > 0) ? floatval($p['price']) : null;
        return $p;
    }, $list));
}

try {
    $db = getDBConnection();

    $query = "SELECT id, name, description, category, price, image_url FROM products WHERE status = 'active' ORDER BY id DESC";
    $stmt = $db->prepare($query);
    $stmt->execute();

    $products = normalizeProducts($stmt->fetchAll());

    echo json_encode([
        "status" => "success",
        "source" => "database",
        "data" => $products
    ], JSON_UNESCAPED_SLASHES);
} catch (Exception $e) {
    // Fallback to local JSON catalog if MySQL is offline
    if (file_exists($jsonFile)) {
        $jsonProducts = json_decode(file_get_contents($jsonFile), true) ?: [];
        $activeProducts = array_filter($jsonProducts, function($p) {
            return ($p['status'] ?? 'active') === 'active';
        });
        $activeProducts = normalizeProducts($activeProducts);

        if (count($activeProducts) > 0) {
            echo json_encode([
                "status" => "success",
                "source" => "json_fallback",
                "data" => $activeProducts
            ], JSON_UNESCAPED_SLASHES);
            exit();
        }
    }

    echo json_encode([
        "status" => "success",
        "source" => "default_fallback",
        "data" => $defaultProducts
    ], JSON_UNESCAPED_SLASHES);
}
