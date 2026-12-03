<?php
/**
 * Admin Database Setup & Sync API Endpoint
 * Safely triggers database schema migration and JSON fallback seeding
 * behind admin authentication (while database/ remains blocked by .htaccess).
 */

if (session_status() === PHP_SESSION_NONE) {
    session_start();
}

header("Access-Control-Allow-Origin: *");
header("Content-Type: application/json; charset=UTF-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Access-Control-Allow-Headers, Authorization, X-Requested-With");

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'OPTIONS') {
    http_response_code(204);
    exit();
}

if (empty($_SESSION['admin_user'])) {
    http_response_code(401);
    echo json_encode([
        "status" => "error",
        "message" => "Admin authentication required to run database setup."
    ]);
    exit();
}

define('DEVDHARA_INCLUDED_SETUP', true);
require_once __DIR__ . '/../../database/setup_db.php';

echo json_encode(runDevDharaDatabaseSetup(), JSON_PRETTY_PRINT);
