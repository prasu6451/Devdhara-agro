<?php
/**
 * Admin Photo Upload API Endpoint
 * Securely uploads product & machinery images into the root Uploads/ directory.
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

if ($method === 'OPTIONS') {
    http_response_code(204);
    exit();
}

if (empty($_SESSION['admin_user'])) {
    http_response_code(401);
    echo json_encode(["status" => "error", "message" => "Admin authentication required."]);
    exit();
}

if ($method !== 'POST') {
    http_response_code(405);
    echo json_encode(["status" => "error", "message" => "POST method required."]);
    exit();
}

if (!isset($_FILES['photo']) || !is_array($_FILES['photo'])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "No photo file received."]);
    exit();
}

$file = $_FILES['photo'];

if ($file['error'] !== UPLOAD_ERR_OK) {
    $errorMessages = [
        UPLOAD_ERR_INI_SIZE   => "File exceeds server upload size limit.",
        UPLOAD_ERR_FORM_SIZE  => "File exceeds maximum allowed size.",
        UPLOAD_ERR_PARTIAL    => "File was only partially uploaded.",
        UPLOAD_ERR_NO_FILE    => "No file was uploaded.",
        UPLOAD_ERR_NO_TMP_DIR => "Missing temporary upload folder on server.",
        UPLOAD_ERR_CANT_WRITE => "Failed to write file to disk.",
        UPLOAD_ERR_EXTENSION  => "File upload stopped by server extension."
    ];
    $msg = $errorMessages[$file['error']] ?? "Unknown upload error.";
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => $msg]);
    exit();
}

// Max file size: 5 MB
$maxSize = 5 * 1024 * 1024;
if ($file['size'] <= 0 || $file['size'] > $maxSize) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Photo must be between 1 byte and 5 MB."]);
    exit();
}

// Verify real MIME type using Fileinfo / getimagesize
$allowedMimeMap = [
    'image/jpeg' => 'jpg',
    'image/png'  => 'png',
    'image/webp' => 'webp',
    'image/gif'  => 'gif',
];

$detectedMime = null;
if (function_exists('finfo_open')) {
    $finfo = finfo_open(FILEINFO_MIME_TYPE);
    if ($finfo) {
        $detectedMime = finfo_file($finfo, $file['tmp_name']);
        finfo_close($finfo);
    }
}
if (!$detectedMime && function_exists('getimagesize')) {
    $imgInfo = @getimagesize($file['tmp_name']);
    if ($imgInfo && !empty($imgInfo['mime'])) {
        $detectedMime = $imgInfo['mime'];
    }
}

if (!$detectedMime || !isset($allowedMimeMap[$detectedMime])) {
    http_response_code(400);
    echo json_encode(["status" => "error", "message" => "Only JPG, PNG, WEBP, and GIF image files are allowed."]);
    exit();
}

$ext = $allowedMimeMap[$detectedMime];

// Sanitize optional prefix ('product' or 'machinery')
$rawPrefix = strtolower(trim($_POST['type'] ?? 'photo'));
$prefix = preg_replace('/[^a-z0-9_-]/', '', $rawPrefix);
if (empty($prefix)) {
    $prefix = 'photo';
}

$uploadDir = dirname(__DIR__, 2) . DIRECTORY_SEPARATOR . 'Uploads';
if (!is_dir($uploadDir)) {
    if (!mkdir($uploadDir, 0755, true)) {
        http_response_code(500);
        echo json_encode(["status" => "error", "message" => "Could not create Uploads directory."]);
        exit();
    }
}

$randomHex = bin2hex(random_bytes(4));
$filename = $prefix . '_' . date('Ymd_His') . '_' . $randomHex . '.' . $ext;
$destination = $uploadDir . DIRECTORY_SEPARATOR . $filename;

if (!move_uploaded_file($file['tmp_name'], $destination)) {
    http_response_code(500);
    echo json_encode(["status" => "error", "message" => "Failed to save uploaded photo."]);
    exit();
}

$relativeUrl = 'Uploads/' . $filename;

echo json_encode([
    "status" => "success",
    "message" => "Photo uploaded to Uploads/ successfully!",
    "filename" => $filename,
    "url" => $relativeUrl
], JSON_UNESCAPED_SLASHES);
