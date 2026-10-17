<?php
/**
 * Admin Statistics API Endpoint
 * Provides summary dashboard metrics for DevDharaAgro Admin Panel.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");

require_once __DIR__ . '/../config/db.php';

$productsCount = 0;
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
        "total_inquiries" => $inquiriesCount,
        "new_inquiries" => $newInquiriesCount,
        "server_time" => date("Y-m-d H:i:s")
    ]
], JSON_PRETTY_PRINT);
