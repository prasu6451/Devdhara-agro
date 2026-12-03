<?php
/**
 * Admin Inquiry Management API Endpoint
 * Handles GET (list), UPDATE_STATUS, and DELETE operations for customer inquiries.
 * Supports MySQL database and fallback to local inquiries.json.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, DELETE, OPTIONS");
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

$jsonFile = __DIR__ . '/../data/inquiries.json';

// Helper: read JSON fallback
function getJsonInquiries($jsonFile) {
    if (file_exists($jsonFile)) {
        return json_decode(file_get_contents($jsonFile), true) ?: [];
    }
    return [];
}

// Helper: save JSON fallback
function saveJsonInquiries($jsonFile, $inquiries) {
    $dir = dirname($jsonFile);
    if (!file_exists($dir)) {
        mkdir($dir, 0777, true);
    }
    file_put_contents($jsonFile, json_encode(array_values($inquiries), JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
}

// --------------------------------------------------------
// ACTION: LIST INQUIRIES
// --------------------------------------------------------
if ($action === 'list' || $method === 'GET') {
    try {
        $db = getDBConnection();
        $stmt = $db->query("SELECT * FROM inquiries ORDER BY id DESC");
        $inquiries = $stmt->fetchAll();

        echo json_encode([
            "status" => "success",
            "source" => "database",
            "data" => $inquiries
        ]);
    } catch (Exception $e) {
        $inquiries = getJsonInquiries($jsonFile);
        $nextId = 1;
        foreach ($inquiries as &$inq) {
            if (empty($inq['id'])) {
                $inq['id'] = $nextId;
            }
            $nextId = max($nextId, (int)$inq['id']) + 1;
            if (empty($inq['status'])) {
                $inq['status'] = 'new';
            }
        }
        unset($inq);
        usort($inquiries, function($a, $b) {
            return (int)($b['id'] ?? 0) <=> (int)($a['id'] ?? 0);
        });
        echo json_encode([
            "status" => "success",
            "source" => "json_fallback",
            "data" => $inquiries
        ]);
    }
    exit();
}

// --------------------------------------------------------
// ACTION: UPDATE INQUIRY STATUS & ADMIN NOTES
// --------------------------------------------------------
if ($action === 'update_status') {
    $id = intval($input['id'] ?? 0);
    $rawStatus = trim($input['status'] ?? 'new');
    $status = in_array($rawStatus, ['new', 'read', 'replied'], true) ? $rawStatus : 'new';
    $adminNotes = trim($input['admin_notes'] ?? '');

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid inquiry ID required."]);
        exit();
    }

    try {
        $db = getDBConnection();
        $stmt = $db->prepare("UPDATE inquiries SET status = :status, admin_notes = :notes WHERE id = :id");
        $stmt->execute([
            ':status' => $status,
            ':notes' => $adminNotes,
            ':id' => $id
        ]);
    } catch (Exception $e) {
        // Handled in JSON fallback below
    }

    // Sync JSON fallback
    $inquiries = getJsonInquiries($jsonFile);
    foreach ($inquiries as &$inq) {
        if ((int)($inq['id'] ?? 0) === $id) {
            $inq['status'] = $status;
            $inq['admin_notes'] = $adminNotes;
            break;
        }
    }
    saveJsonInquiries($jsonFile, $inquiries);

    echo json_encode([
        "status" => "success",
        "message" => "Inquiry status updated successfully!"
    ]);
    exit();
}

// --------------------------------------------------------
// ACTION: DELETE INQUIRY
// --------------------------------------------------------
if ($action === 'delete') {
    $id = intval($input['id'] ?? 0);

    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(["status" => "error", "message" => "Valid inquiry ID required for deletion."]);
        exit();
    }

    try {
        $db = getDBConnection();
        $stmt = $db->prepare("DELETE FROM inquiries WHERE id = :id");
        $stmt->execute([':id' => $id]);
    } catch (Exception $e) {
        // Handled in JSON fallback below
    }

    // Sync JSON fallback
    $inquiries = getJsonInquiries($jsonFile);
    $inquiries = array_filter($inquiries, function($inq) use ($id) {
        return (int)($inq['id'] ?? 0) !== $id;
    });
    saveJsonInquiries($jsonFile, $inquiries);

    echo json_encode([
        "status" => "success",
        "message" => "Inquiry deleted successfully!"
    ]);
    exit();
}

http_response_code(400);
echo json_encode(["status" => "error", "message" => "Invalid action specified."]);
