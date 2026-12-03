<?php
/**
 * ==============================================================================
 * DevDharaAgro - Universal Production Router
 * ==============================================================================
 * Compatible with Local XAMPP (any folder name), Apache, LiteSpeed, and Nginx.
 * Serves frontend pages and assets cleanly from the frontend/ directory.
 * ==============================================================================
 */

$requestUri = $_SERVER['REQUEST_URI'] ?? '/';
$parsedPath = parse_url($requestUri, PHP_URL_PATH) ?: '/';

// Dynamically strip the directory where index.php resides (e.g. /Devdhara-agro)
$scriptDir = str_replace('\\', '/', dirname($_SERVER['SCRIPT_NAME'] ?? '/'));
$scriptDir = rtrim($scriptDir, '/');

if ($scriptDir !== '' && stripos($parsedPath, $scriptDir) === 0) {
    $cleanPath = substr($parsedPath, strlen($scriptDir));
} else {
    $cleanPath = $parsedPath;
}
$cleanPath = trim($cleanPath, '/');

// Prevent directory traversal & block direct access to sensitive folders
if (strpos($cleanPath, '..') !== false || preg_match('#^(database|backend/data)(/|$)#i', $cleanPath)) {
    http_response_code(403);
    echo "<h1>403 Forbidden</h1>";
    exit;
}

// Redirect /admin -> /admin/ preserving the detected base directory
if (strtolower($cleanPath) === 'admin') {
    header('Location: ' . $scriptDir . '/admin/', true, 301);
    exit;
}

// Serve automatic SEO sitemap.xml & robots.txt if routed through index.php
if (strtolower($cleanPath) === 'sitemap.xml') {
    require __DIR__ . '/backend/api/sitemap.php';
    exit;
}
if (strtolower($cleanPath) === 'robots.txt') {
    require __DIR__ . '/backend/api/robots.php';
    exit;
}

// Clean route mapping to frontend/*.html
$routes = [
    ''                  => 'index.html',
    'index'             => 'index.html',
    'index.html'        => 'index.html',
    'products'          => 'products.html',
    'products.html'     => 'products.html',
    'consultation'      => 'consultation.html',
    'consultation.html' => 'consultation.html',
    'machinery'         => 'machinery.html',
    'machinery.html'    => 'machinery.html',
    'account'           => 'account.html',
    'account.html'      => 'account.html',
];

$routeKey = strtolower($cleanPath);
if (isset($routes[$routeKey])) {
    $targetFile = __DIR__ . '/frontend/' . $routes[$routeKey];
    if (is_file($targetFile)) {
        header('Content-Type: text/html; charset=UTF-8');
        readfile($targetFile);
        exit;
    }
}

// Serve frontend or Uploads static assets if routed through index.php (e.g. without mod_rewrite)
$staticMap = [
    'css'  => 'text/css; charset=UTF-8',
    'js'   => 'application/javascript; charset=UTF-8',
    'jpeg' => 'image/jpeg',
    'jpg'  => 'image/jpeg',
    'png'  => 'image/png',
    'gif'  => 'image/gif',
    'svg'  => 'image/svg+xml',
    'webp' => 'image/webp',
    'ico'  => 'image/x-icon',
];

$ext = strtolower(pathinfo($cleanPath, PATHINFO_EXTENSION));
if (isset($staticMap[$ext])) {
    // Check Uploads/ directory first
    if (preg_match('#^Uploads/(.+)$#i', $cleanPath, $m)) {
        $uploadsRoot = realpath(__DIR__ . '/Uploads');
        $uploadCandidate = realpath(__DIR__ . '/Uploads/' . $m[1]);
        if ($uploadsRoot && $uploadCandidate && strpos($uploadCandidate, $uploadsRoot) === 0 && is_file($uploadCandidate)) {
            header('Content-Type: ' . $staticMap[$ext]);
            readfile($uploadCandidate);
            exit;
        }
    }

    $unprefixed = preg_replace('#^frontend/#i', '', $cleanPath);
    $frontendRoot = realpath(__DIR__ . '/frontend');
    $candidate = realpath(__DIR__ . '/frontend/' . $unprefixed);

    if ($frontendRoot && $candidate && strpos($candidate, $frontendRoot) === 0 && is_file($candidate)) {
        header('Content-Type: ' . $staticMap[$ext]);
        readfile($candidate);
        exit;
    }
}

// Fallback: serve frontend home page
$homeFile = __DIR__ . '/frontend/index.html';
if (is_file($homeFile)) {
    header('Content-Type: text/html; charset=UTF-8');
    readfile($homeFile);
    exit;
}

http_response_code(404);
echo "<h1>DevDharaAgro - 404 Not Found</h1><p>The requested page could not be located on the server.</p>";
