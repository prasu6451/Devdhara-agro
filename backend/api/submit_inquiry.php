<?php
/**
 * POST Submit Inquiry API Endpoint
 * Processes inquiry submissions from contact, cart, consultation, and machinery support forms.
 * Saves to MySQL database or falls back to local JSON storage with full schema fields.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit();
}

require_once __DIR__ . '/../config/db.php';

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method Not Allowed. Use POST."]);
    exit();
}

$inputData = json_decode(file_get_contents("php://input"), true);
if (empty($inputData)) {
    $inputData = $_POST;
}

$name = trim($inputData['name'] ?? '');
$email = trim($inputData['email'] ?? '');
$phone = trim($inputData['phone'] ?? '');
$message = trim($inputData['message'] ?? '');
$userId = !empty($_SESSION['customer_user']['id']) ? (int)$_SESSION['customer_user']['id'] : null;

if (empty($name) || empty($email) || empty($message)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Please fill in all required fields (Name, Email, Message)."]);
    exit();
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Invalid email format."]);
    exit();
}

$now = date('Y-m-d H:i:s');
$responsePayload = [
    "user_id" => $userId,
    "name" => $name,
    "email" => $email,
    "phone" => $phone,
    "message" => $message,
    "status" => "new",
    "admin_notes" => "",
    "created_at" => $now
];

try {
    $db = getDBConnection();

    // Verify user_id still exists in DB to avoid foreign key violation
    if ($userId !== null) {
        $uStmt = $db->prepare("SELECT id FROM users WHERE id = :uid LIMIT 1");
        $uStmt->execute([':uid' => $userId]);
        if (!$uStmt->fetch()) {
            $userId = null;
            $responsePayload['user_id'] = null;
        }
    }

    $query = "INSERT INTO inquiries (user_id, name, email, phone, message) VALUES (:user_id, :name, :email, :phone, :message)";
    $stmt = $db->prepare($query);
    $stmt->execute([
        ':user_id' => $userId,
        ':name' => $name,
        ':email' => $email,
        ':phone' => $phone,
        ':message' => $message
    ]);

    $responsePayload['id'] = (int)$db->lastInsertId();

    echo json_encode([
        "status" => "success",
        "source" => "database",
        "message" => "Thank you! Your inquiry has been submitted successfully.",
        "data" => $responsePayload
    ]);
    exit();
} catch (Exception $e) {
    $logDirectory = __DIR__ . '/../data';
    if (!file_exists($logDirectory)) {
        mkdir($logDirectory, 0777, true);
    }

    $logFile = $logDirectory . '/inquiries.json';
    $existingLogs = [];

    if (file_exists($logFile)) {
        $existingLogs = json_decode(file_get_contents($logFile), true) ?: [];
    }

    $maxId = 0;
    foreach ($existingLogs as $entry) {
        $entryId = (int)($entry['id'] ?? 0);
        if ($entryId > $maxId) {
            $maxId = $entryId;
        }
    }
    $responsePayload['id'] = $maxId + 1;
    $existingLogs[] = $responsePayload;

    if (file_put_contents($logFile, json_encode($existingLogs, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES))) {
        echo json_encode([
            "status" => "success",
            "source" => "local_file",
            "message" => "Thank you! Your inquiry has been received.",
            "data" => $responsePayload
        ]);
    } else {
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "Failed to save inquiry. Please try again later."
        ]);
    }
}
