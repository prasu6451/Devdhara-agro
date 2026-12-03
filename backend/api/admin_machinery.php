<?php
/**
 * Admin Machinery Fleet Management API Endpoint
 * Handles GET (list), CREATE, UPDATE, and DELETE operations for machinery equipment.
 * Supports MySQL database and fallback to local machinery.json.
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

$jsonFile = __DIR__ . '/../data/machinery.json';

// Helper: read JSON fallback
function getJsonMachinery($jsonFile) {
    if (file_exists($jsonFile)) {
        return json_decode(file_get_contents($jsonFile), true) ?: [];
    }
    return [];
}

// Helper: save JSON fallback
function saveJsonMachinery($jsonFile, $machines) {
    $dir = dirname($jsonFile);
    if (!file_exists($dir)) {
        mkdir($dir, 0777, true);
    }
    file_put_contents($jsonFile, json_encode(array_values($machines), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

// --------------------------------------------------------
// ACTION: LIST MACHINERY
// --------------------------------------------------------
if ($action === 'list' || ($method === 'GET' && empty($action))) {
    try {
        $db = getDBConnection();
        $stmt = $db->query("SELECT * FROM machinery ORDER BY id DESC");
        $machines = $stmt->fetchAll();

        echo json_encode([
            "status" => "success",
            "source" => "database",
            "data" => $machines
        ]);
    } catch (Exception $e) {
        $machines = getJsonMachinery($jsonFile);
        echo json_encode([
            "status" => "success",
            "source" => "json_fallback",
            "data" => $machines
        ]);
    }
    exit();
}

// --------------------------------------------------------
// ACTION: CREATE MACHINERY
// --------------------------------------------------------
if ($action === 'create') {
    $name = trim($input['name'] ?? '');
    $badge = trim($input['badge'] ?? 'Featured');
    $rentPrice = floatval($input['rent_price'] ?? 0);
    $buyPrice = floatval($input['buy_price'] ?? 0);
    $description = trim($input['description'] ?? '');
    $imageUrl = trim($input['image_url'] ?? '');
    $status = in_array(trim($input['status'] ?? 'active'), ['active', 'inactive'], true) ? trim($input['status']) : 'active';

    if (empty($name) || $rentPrice <= 0 || $buyPrice <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Machine name, valid daily rent rate, and purchase price are required."]);
        exit();
    }

    if (empty($imageUrl)) {
        $imageUrl = 'images/mach-compact-tractor.jpg';
    }

    try {
        $db = getDBConnection();
        $query = "INSERT INTO machinery (name, badge, description, rent_price, buy_price, image_url, status) 
                  VALUES (:name, :badge, :description, :rent_price, :buy_price, :image_url, :status)";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':name' => $name,
            ':badge' => $badge,
            ':description' => $description,
            ':rent_price' => $rentPrice,
            ':buy_price' => $buyPrice,
            ':image_url' => $imageUrl,
            ':status' => $status
        ]);
        $newId = (int)$db->lastInsertId();

        // Also sync to JSON fallback
        $machines = getJsonMachinery($jsonFile);
        $machines[] = [
            "id" => $newId,
            "name" => $name,
            "badge" => $badge,
            "description" => $description,
            "rent_price" => $rentPrice,
            "buy_price" => $buyPrice,
            "image_url" => $imageUrl,
            "status" => $status,
            "created_at" => date("Y-m-d H:i:s")
        ];
        saveJsonMachinery($jsonFile, $machines);

        echo json_encode([
            "status" => "success",
            "message" => "Machinery equipment posted successfully!",
            "id" => $newId
        ]);
    } catch (Exception $e) {
        // Fallback to JSON file save
        $machines = getJsonMachinery($jsonFile);
        $newId = count($machines) > 0 ? max(array_column($machines, 'id')) + 1 : 1;
        $newItem = [
            "id" => $newId,
            "name" => $name,
            "badge" => $badge,
            "description" => $description,
            "rent_price" => $rentPrice,
            "buy_price" => $buyPrice,
            "image_url" => $imageUrl,
            "status" => $status,
            "created_at" => date("Y-m-d H:i:s")
        ];
        $machines[] = $newItem;
        saveJsonMachinery($jsonFile, $machines);

        echo json_encode([
            "status" => "success",
            "message" => "Machinery equipment saved to local sync!",
            "id" => $newId
        ]);
    }
    exit();
}

// --------------------------------------------------------
// ACTION: UPDATE MACHINERY
// --------------------------------------------------------
if ($action === 'update') {
    $id = (int)($input['id'] ?? 0);
    $name = trim($input['name'] ?? '');
    $badge = trim($input['badge'] ?? 'Featured');
    $rentPrice = floatval($input['rent_price'] ?? 0);
    $buyPrice = floatval($input['buy_price'] ?? 0);
    $description = trim($input['description'] ?? '');
    $imageUrl = trim($input['image_url'] ?? '');
    $status = in_array(trim($input['status'] ?? 'active'), ['active', 'inactive'], true) ? trim($input['status']) : 'active';

    if ($id <= 0 || empty($name) || $rentPrice <= 0 || $buyPrice <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid Machine ID, Name, Rent Price, and Buy Price are required."]);
        exit();
    }

    if (empty($imageUrl)) {
        $imageUrl = 'images/mach-compact-tractor.jpg';
    }

    try {
        $db = getDBConnection();
        $query = "UPDATE machinery SET 
                    name = :name,
                    badge = :badge,
                    description = :description,
                    rent_price = :rent_price,
                    buy_price = :buy_price,
                    image_url = :image_url,
                    status = :status
                  WHERE id = :id";
        $stmt = $db->prepare($query);
        $stmt->execute([
            ':id' => $id,
            ':name' => $name,
            ':badge' => $badge,
            ':description' => $description,
            ':rent_price' => $rentPrice,
            ':buy_price' => $buyPrice,
            ':image_url' => $imageUrl,
            ':status' => $status
        ]);

        // Sync to JSON
        $machines = getJsonMachinery($jsonFile);
        foreach ($machines as &$m) {
            if ((int)$m['id'] === $id) {
                $m['name'] = $name;
                $m['badge'] = $badge;
                $m['description'] = $description;
                $m['rent_price'] = $rentPrice;
                $m['buy_price'] = $buyPrice;
                $m['image_url'] = $imageUrl;
                $m['status'] = $status;
                break;
            }
        }
        saveJsonMachinery($jsonFile, $machines);

        echo json_encode(["status" => "success", "message" => "Machinery equipment updated successfully!"]);
    } catch (Exception $e) {
        // Fallback update JSON
        $machines = getJsonMachinery($jsonFile);
        foreach ($machines as &$m) {
            if ((int)$m['id'] === $id) {
                $m['name'] = $name;
                $m['badge'] = $badge;
                $m['description'] = $description;
                $m['rent_price'] = $rentPrice;
                $m['buy_price'] = $buyPrice;
                $m['image_url'] = $imageUrl;
                $m['status'] = $status;
                break;
            }
        }
        saveJsonMachinery($jsonFile, $machines);

        echo json_encode(["status" => "success", "message" => "Machinery equipment updated in local storage."]);
    }
    exit();
}

// --------------------------------------------------------
// ACTION: DELETE MACHINERY
// --------------------------------------------------------
if ($action === 'delete') {
    $id = (int)($input['id'] ?? ($_GET['id'] ?? 0));

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid Machine ID required for deletion."]);
        exit();
    }

    try {
        $db = getDBConnection();
        $stmt = $db->prepare("DELETE FROM machinery WHERE id = :id");
        $stmt->execute([':id' => $id]);

        // Sync to JSON
        $machines = getJsonMachinery($jsonFile);
        $machines = array_filter($machines, function($m) use ($id) {
            return (int)$m['id'] !== $id;
        });
        saveJsonMachinery($jsonFile, $machines);

        echo json_encode(["status" => "success", "message" => "Machine removed from fleet successfully!"]);
    } catch (Exception $e) {
        $machines = getJsonMachinery($jsonFile);
        $machines = array_filter($machines, function($m) use ($id) {
            return (int)$m['id'] !== $id;
        });
        saveJsonMachinery($jsonFile, $machines);

        echo json_encode(["status" => "success", "message" => "Machine removed from local storage."]);
    }
    exit();
}

http_response_code(400);
echo json_encode(["status" => "error", "message" => "Invalid action specified."]);
