<?php
/**
 * Admin Product Management API Endpoint
 * Handles GET (list), CREATE, UPDATE, and DELETE operations for products.
 * Supports MySQL database and fallback to local products.json.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

require_once __DIR__ . '/../config/db.php';

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$input = json_decode(file_get_contents("php://input"), true) ?: $_POST;
$action = $input['action'] ?? ($_GET['action'] ?? 'list');

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit();
}

if (empty($_SESSION['admin_user'])) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Admin authentication required."]);
    exit();
}

$jsonFile = __DIR__ . '/../data/products.json';
$defaultProductImage = 'images/prod-wheat-seeds.jpg';

// Helper: read JSON fallback
function getJsonProducts($jsonFile) {
    if (file_exists($jsonFile)) {
        return json_decode(file_get_contents($jsonFile), true) ?: [];
    }
    return [];
}

// Helper: save JSON fallback
function saveJsonProducts($jsonFile, $products) {
    $dir = dirname($jsonFile);
    if (!file_exists($dir)) {
        mkdir($dir, 0777, true);
    }
    file_put_contents($jsonFile, json_encode(array_values($products), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

// --------------------------------------------------------
// ACTION: LIST PRODUCTS
// --------------------------------------------------------
if ($action === 'list' || $method === 'GET') {
    try {
        $db = getDBConnection();
        $stmt = $db->query("SELECT * FROM products ORDER BY id DESC");
        $products = $stmt->fetchAll();

        // Normalize price: treat 0 / "0.00" as null
        $products = array_map(function($p) {
            $p['price'] = ($p['price'] !== null && floatval($p['price']) > 0) ? floatval($p['price']) : null;
            return $p;
        }, $products);

        echo json_encode([
            "status" => "success",
            "source" => "database",
            "data" => $products
        ]);
    } catch (Exception $e) {
        // Fallback to JSON file
        $products = getJsonProducts($jsonFile);
        echo json_encode([
            "status" => "success",
            "source" => "json_fallback",
            "data" => $products
        ]);
    }
    exit();
}

// --------------------------------------------------------
// ACTION: CREATE PRODUCT
// --------------------------------------------------------
if ($action === 'create') {
    $name = trim($input['name'] ?? '');
    $category = trim($input['category'] ?? '');
    $priceRaw = $input['price'] ?? null;
    $price = ($priceRaw !== null && $priceRaw !== '') ? floatval($priceRaw) : null;
    $description = trim($input['description'] ?? '');
    $imageUrl = trim($input['image_url'] ?? '');
    $status = in_array(trim($input['status'] ?? 'active'), ['active', 'inactive'], true) ? trim($input['status']) : 'active';

    if (empty($name) || empty($category)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Product name and category are required."]);
        exit();
    }

    if (empty($imageUrl)) {
        $imageUrl = $defaultProductImage;
    }

    try {
        $db = getDBConnection();
        $query = "INSERT INTO products (name, category, price, description, image_url, status) 
                  VALUES (:name, :category, :price, :description, :image_url, :status)";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':name' => $name,
            ':category' => $category,
            ':price' => $price,
            ':description' => $description,
            ':image_url' => $imageUrl,
            ':status' => $status
        ]);
        $newId = $db->lastInsertId();

        // Also sync JSON fallback
        $products = getJsonProducts($jsonFile);
        $products[] = [
            "id" => (int)$newId,
            "name" => $name,
            "category" => $category,
            "price" => $price,
            "description" => $description,
            "image_url" => $imageUrl,
            "status" => $status,
            "created_at" => date("Y-m-d H:i:s")
        ];
        saveJsonProducts($jsonFile, $products);

        echo json_encode([
            "status" => "success",
            "message" => "Product created successfully!",
            "id" => $newId
        ]);
    } catch (Exception $e) {
        // Fallback to JSON update
        $products = getJsonProducts($jsonFile);
        $maxId = 0;
        foreach ($products as $p) {
            if ($p['id'] > $maxId) $maxId = $p['id'];
        }
        $newId = $maxId + 1;
        $newProduct = [
            "id" => $newId,
            "name" => $name,
            "category" => $category,
            "price" => $price,
            "description" => $description,
            "image_url" => $imageUrl,
            "status" => $status,
            "created_at" => date("Y-m-d H:i:s")
        ];
        array_unshift($products, $newProduct);
        saveJsonProducts($jsonFile, $products);

        echo json_encode([
            "status" => "success",
            "message" => "Product created in local storage!",
            "id" => $newId,
            "source" => "json_fallback"
        ]);
    }
    exit();
}

// --------------------------------------------------------
// ACTION: UPDATE PRODUCT
// --------------------------------------------------------
if ($action === 'update') {
    $id = intval($input['id'] ?? 0);
    $name = trim($input['name'] ?? '');
    $category = trim($input['category'] ?? '');
    $priceRaw = $input['price'] ?? null;
    $price = ($priceRaw !== null && $priceRaw !== '') ? floatval($priceRaw) : null;
    $description = trim($input['description'] ?? '');
    $imageUrl = trim($input['image_url'] ?? '');
    $status = in_array(trim($input['status'] ?? 'active'), ['active', 'inactive'], true) ? trim($input['status']) : 'active';

    if ($id <= 0 || empty($name) || empty($category)) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid product ID, name, and category are required."]);
        exit();
    }

    if (empty($imageUrl)) {
        $imageUrl = $defaultProductImage;
    }

    try {
        $db = getDBConnection();
        $query = "UPDATE products 
                  SET name = :name, category = :category, price = :price, description = :description, image_url = :image_url, status = :status
                  WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':name' => $name,
            ':category' => $category,
            ':price' => $price,
            ':description' => $description,
            ':image_url' => $imageUrl,
            ':status' => $status,
            ':id' => $id
        ]);
    } catch (Exception $e) {
        // Handled in JSON sync below
    }

    // Always sync JSON file
    $products = getJsonProducts($jsonFile);
    foreach ($products as &$p) {
        if ((int)$p['id'] === $id) {
            $p['name'] = $name;
            $p['category'] = $category;
            $p['price'] = $price;
            $p['description'] = $description;
            $p['image_url'] = $imageUrl;
            $p['status'] = $status;
            break;
        }
    }
    saveJsonProducts($jsonFile, $products);

    echo json_encode([
        "status" => "success",
        "message" => "Product updated successfully!"
    ]);
    exit();
}

// --------------------------------------------------------
// ACTION: DELETE PRODUCT
// --------------------------------------------------------
if ($action === 'delete') {
    $id = intval($input['id'] ?? 0);

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid product ID is required for deletion."]);
        exit();
    }

    try {
        $db = getDBConnection();
        $stmt = $db->prepare("DELETE FROM products WHERE id = :id");
        $stmt->execute([':id' => $id]);
    } catch (Exception $e) {
        // Handled in JSON sync below
    }

    // Sync JSON fallback
    $products = getJsonProducts($jsonFile);
    $products = array_filter($products, function($p) use ($id) {
        return (int)$p['id'] !== $id;
    });
    saveJsonProducts($jsonFile, $products);

    echo json_encode([
        "status" => "success",
        "message" => "Product deleted successfully!"
    ]);
    exit();
}

http_response_code(400);
echo json_encode(["status" => "error", "message" => "Invalid action specified."]);
