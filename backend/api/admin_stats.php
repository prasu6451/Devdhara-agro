<?php
/**
 * Admin Statistics API Endpoint
 * Provides summary dashboard metrics for DevDharaAgro Admin Panel.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit();
}

if (empty($_SESSION['admin_user'])) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Admin authentication required."]);
    exit();
}

require_once __DIR__ . '/../config/db.php';

$productsCount = 0;
$machineryCount = 0;
$usersCount = 0;
$inquiriesCount = 0;
$newInquiriesCount = 0;
$dbConnected = false;
$dbMessage = "";

try {
    $db = getDBConnection();
    $dbConnected = true;

    // Count products
    $pStmt = $db->query("SELECT COUNT(*) as cnt FROM products");
    $productsCount = (int)$pStmt->fetch()['cnt'];

    // Count machinery
    $mStmt = $db->query("SELECT COUNT(*) as cnt FROM machinery");
    $machineryCount = (int)$mStmt->fetch()['cnt'];

    // Count registered client users
    $uStmt = $db->query("SELECT COUNT(*) as cnt FROM users");
    $usersCount = (int)$uStmt->fetch()['cnt'];

    // Count total inquiries
    $iStmt = $db->query("SELECT COUNT(*) as cnt FROM inquiries");
    $inquiriesCount = (int)$iStmt->fetch()['cnt'];

    // Count new inquiries
    $nStmt = $db->query("SELECT COUNT(*) as cnt FROM inquiries WHERE status = 'new'");
    $newInquiriesCount = (int)$nStmt->fetch()['cnt'];

} catch (Exception $e) {
    $dbConnected = false;
    $dbMessage = $e->getMessage();

    // Fallback to local JSON files
    $productsFile = __DIR__ . '/../data/products.json';
    if (file_exists($productsFile)) {
        $prods = json_decode(file_get_contents($productsFile), true) ?: [];
        $productsCount = count($prods);
    }

    $machineryFile = __DIR__ . '/../data/machinery.json';
    if (file_exists($machineryFile)) {
        $machs = json_decode(file_get_contents($machineryFile), true) ?: [];
        $machineryCount = count($machs);
    }

    $usersFile = __DIR__ . '/../data/users.json';
    if (file_exists($usersFile)) {
        $users = json_decode(file_get_contents($usersFile), true) ?: [];
        $usersCount = count($users);
    }

    $inquiriesFile = __DIR__ . '/../data/inquiries.json';
    if (file_exists($inquiriesFile)) {
        $inqs = json_decode(file_get_contents($inquiriesFile), true) ?: [];
        $inquiriesCount = count($inqs);
        foreach ($inqs as $inq) {
            if (($inq['status'] ?? 'new') === 'new') {
                $newInquiriesCount++;
            }
        }
    }
}

echo json_encode([
    "status" => "success",
    "db_connected" => $dbConnected,
    "db_message" => $dbMessage,
    "metrics" => [
        "total_products" => $productsCount,
        "total_machinery" => $machineryCount,
        "total_users" => $usersCount,
        "total_inquiries" => $inquiriesCount,
        "new_inquiries" => $newInquiriesCount,
        "server_time" => date("Y-m-d H:i:s")
    ]
], JSON_PRETTY_PRINT);
