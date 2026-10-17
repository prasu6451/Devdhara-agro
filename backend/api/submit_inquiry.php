<?php
/**
 * POST Submit Inquiry API Endpoint
 * Processes inquiry submissions from the contact form.
 * Saves to database or falls back to a local JSON file.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Max-Age: 3600");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

// Handle preflight OPTIONS request
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit();
}

require_once __DIR__ . '/../config/db.php';

// Only allow POST
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "Method Not Allowed. Use POST."]);
    exit();
}

// Get input data
$inputData = json_decode(file_get_contents("php://input"), true);

// Fallback to $_POST if json_decode is empty (e.g., standard form submit)
if (empty($inputData)) {
    $inputData = $_POST;
}

$name = trim($inputData['name'] ?? '');
$email = trim($inputData['email'] ?? '');
$phone = trim($inputData['phone'] ?? '');
$message = trim($inputData['message'] ?? '');

// Simple validations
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

$responsePayload = [
    "name" => $name,
    "email" => $email,
    "phone" => $phone,
    "message" => $message,
    "timestamp" => date('Y-m-d H:i:s')
];

try {
    // Attempt Database insert
    $db = getDBConnection();
    
    $query = "INSERT INTO inquiries (name, email, phone, message) VALUES (:name, :email, :phone, :message)";
    $stmt = $db->prepare($query);
    
    $stmt->bindParam(':name', $name);
    $stmt->bindParam(':email', $email);
    $stmt->bindParam(':phone', $phone);
    $stmt->bindParam(':message', $message);
    
    if ($stmt->execute()) {
        echo json_encode([
            "status" => "success",
            "source" => "database",
            "message" => "Thank you! Your inquiry has been submitted successfully and saved in our database.",
            "data" => $responsePayload
        ]);
        exit();
    } else {
        throw new Exception("SQL execution failed.");
    }
} catch (Exception $e) {
    // Database connection or insert failed. Fallback to saving in local JSON file.
    $logDirectory = __DIR__ . '/../data';
    if (!file_exists($logDirectory)) {
        mkdir($logDirectory, 0777, true);
    }
    
    $logFile = $logDirectory . '/inquiries.json';
    $existingLogs = [];
    
    if (file_exists($logFile)) {
        $existingContent = file_get_contents($logFile);
        $existingLogs = json_decode($existingContent, true) ?: [];
    }
    
    $existingLogs[] = $responsePayload;
    
    if (file_put_contents($logFile, json_encode($existingLogs, JSON_PRETTY_PRINT))) {
        echo json_encode([
            "status" => "success",
            "source" => "local_file",
            "message" => "Inquiry saved locally (Database offline). Thank you for contacting us!",
            "data" => $responsePayload,
            "system_note" => "Saved locally because: " . $e->getMessage()
        ]);
    } else {
        // Ultimate fallback
        http_response_code(500);
        echo json_encode([
            "status" => "error",
            "message" => "Failed to save inquiry. Please try again later.",
            "error_details" => $e->getMessage()
        ]);
    }
}
