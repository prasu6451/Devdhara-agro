<?php
/**
 * Admin Registered Clients Management API Endpoint
 * Handles GET (list) and DELETE operations for registered customer accounts.
 * Never returns password hashes. Supports MySQL with JSON fallback.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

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

require_once __DIR__ . '/../config/db.php';

$jsonFile = __DIR__ . '/../data/users.json';

function getJsonUsers($jsonFile) {
    if (file_exists($jsonFile)) {
        return json_decode(file_get_contents($jsonFile), true) ?: [];
    }
    return [];
}

function saveJsonUsers($jsonFile, $users) {
    $dir = dirname($jsonFile);
    if (!file_exists($dir)) {
        mkdir($dir, 0777, true);
    }
    file_put_contents($jsonFile, json_encode(array_values($users), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

function sanitizeClientRecord($u) {
    return [
        "id"            => (int)($u['id'] ?? 0),
        "full_name"     => $u['full_name'] ?? '',
        "email"         => $u['email'] ?? '',
        "phone"         => $u['phone'] ?? '',
        "address"       => $u['address'] ?? '',
        "city"          => $u['city'] ?? '',
        "state"         => $u['state'] ?? '',
        "pincode"       => $u['pincode'] ?? '',
        "inquiry_count" => (int)($u['inquiry_count'] ?? 0),
        "created_at"    => $u['created_at'] ?? '',
        "updated_at"    => $u['updated_at'] ?? ''
    ];
}

// --------------------------------------------------------
// ACTION: LIST REGISTERED CLIENTS
// --------------------------------------------------------
if ($action === 'list' || ($method === 'GET' && empty($_GET['action']))) {
    try {
        $db = getDBConnection();
        $sql = "SELECT u.id, u.full_name, u.email, u.phone, u.address, u.city, u.state, u.pincode, u.created_at, u.updated_at,
                       (SELECT COUNT(*) FROM inquiries i WHERE i.user_id = u.id OR LOWER(i.email) = LOWER(u.email)) AS inquiry_count
                FROM users u
                ORDER BY u.id DESC";
        $stmt = $db->query($sql);
        $rows = $stmt->fetchAll();
        $clients = array_map('sanitizeClientRecord', $rows);

        echo json_encode([
            "status" => "success",
            "source" => "database",
            "count"  => count($clients),
            "data"   => $clients
        ], JSON_UNESCAPED_SLASHES);
    } catch (Exception $e) {
        $rawUsers = getJsonUsers($jsonFile);
        $clients = array_map('sanitizeClientRecord', $rawUsers);
        usort($clients, function($a, $b) {
            return $b['id'] <=> $a['id'];
        });

        echo json_encode([
            "status" => "success",
            "source" => "json_fallback",
            "count"  => count($clients),
            "data"   => $clients
        ], JSON_UNESCAPED_SLASHES);
    }
    exit();
}

// --------------------------------------------------------
// ACTION: DELETE CLIENT ACCOUNT
// --------------------------------------------------------
if ($action === 'delete') {
    $id = (int)($input['id'] ?? ($_GET['id'] ?? 0));

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid client ID is required for deletion."]);
        exit();
    }

    try {
        $db = getDBConnection();
        $stmt = $db->prepare("DELETE FROM users WHERE id = :id");
        $stmt->execute([':id' => $id]);
    } catch (Exception $e) {
        // Handled in JSON sync below
    }

    $users = getJsonUsers($jsonFile);
    $users = array_filter($users, function($u) use ($id) {
        return (int)($u['id'] ?? 0) !== $id;
    });
    saveJsonUsers($jsonFile, $users);

    echo json_encode([
        "status"  => "success",
        "message" => "Client account deleted successfully!"
    ]);
    exit();
}

http_response_code(400);
echo json_encode(["status" => "error", "message" => "Invalid action specified."]);
