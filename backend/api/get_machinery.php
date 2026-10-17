<?php
/**
 * GET Machinery Fleet API Endpoint
 * Returns all active farm machinery equipment for Rent or Buy.
 * Serves data from MySQL database or fallback to machinery.json.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET");

require_once __DIR__ . '/../config/db.php';

$jsonFile = __DIR__ . '/../data/machinery.json';

try {
    $db = getDBConnection();
    $stmt = $db->query("SELECT * FROM machinery WHERE status = 'active' ORDER BY id ASC");
    $machines = $stmt->fetchAll();

    if ($machines && count($machines) > 0) {
        echo json_encode([
            "status" => "success",
            "source" => "database",
            "count" => count($machines),
            "data" => $machines
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
        exit();
    } else {
        throw new Exception("No active machinery in database.");
    }
} catch (Exception $e) {
    if (file_exists($jsonFile)) {
        $data = json_decode(file_get_contents($jsonFile), true) ?: [];
        $activeMachines = array_values(array_filter($data, function($m) {
            return ($m['status'] ?? 'active') === 'active';
        }));
        echo json_encode([
            "status" => "success",
            "source" => "json_fallback",
            "count" => count($activeMachines),
            "data" => $activeMachines
        ], JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES);
        exit();
    }

    echo json_encode([
        "status" => "error",
        "message" => "Machinery fleet not available.",
        "data" => []
    ]);
}
