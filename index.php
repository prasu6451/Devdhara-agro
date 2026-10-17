<?php
/**
 * ==============================================================================
 * DevDharaAgro - Universal Production Router
 * ==============================================================================
 * Compatible with Hostinger (LiteSpeed / Apache), Nginx, and Local XAMPP.
 * Handles clean URLs, extensionless routing, and static asset fallbacks seamlessly.
 * ==============================================================================
 */

$requestUri = $_SERVER['REQUEST_URI'] ?? '/';
$parsedPath = parse_url($requestUri, PHP_URL_PATH);

// Normalize path: strip local /devdharaagro or hosting subfolder prefixes
$cleanPath = preg_replace('#^/(devdharaagro|public_html)/?#i', '/', $parsedPath);
$cleanPath = trim($cleanPath, '/');

// Direct mapping for clean extensionless URLs
$routes = [
    ''              => 'index.html',
    'index'         => 'index.html',
    'index.html'    => 'index.html',
    'products'      => 'products.html',
    'products.html' => 'products.html',
    'consultation'  => 'consultation.html',
    'consultation.html' => 'consultation.html',
    'machinery'     => 'machinery.html',
    'machinery.html' => 'machinery.html',
    'account'       => 'account.html',
    'account.html'  => 'account.html',
];

// Handle Admin routing
if ($cleanPath === 'admin') {
    $redirectUrl = (strpos($parsedPath, '/devdharaagro') !== false ? '/devdharaagro/admin/' : '/admin/');
    header("Location: $redirectUrl", true, 301);
    exit;
}

// Serve recognized page routes
if (isset($routes[$cleanPath])) {
    $target = $routes[$cleanPath];
    if (file_exists(__DIR__ . '/' . $target)) {
        header('Content-Type: text/html; charset=UTF-8');
        include __DIR__ . '/' . $target;
        exit;
    } elseif (file_exists(__DIR__ . '/frontend/' . $target)) {
        header('Content-Type: text/html; charset=UTF-8');
        include __DIR__ . '/frontend/' . $target;
        exit;
    }
}

// Serve static assets if routed through index.php
$staticMap = [
    'css' => 'text/css',
    'js' => 'application/javascript',
    'jpeg' => 'image/jpeg',
    'jpg' => 'image/jpeg',
    'png' => 'image/png',
    'svg' => 'image/svg+xml',
    'webp' => 'image/webp',
    'ico' => 'image/x-icon',
];
$ext = strtolower(pathinfo($cleanPath, PATHINFO_EXTENSION));
if (isset($staticMap[$ext])) {
    $candidates = [
        __DIR__ . '/' . $cleanPath,
        __DIR__ . '/frontend/' . $cleanPath,
    ];
    // Also try stripping leading 'frontend/' if duplicated
    $unprefixed = preg_replace('#^frontend/#', '', $cleanPath);
    $candidates[] = __DIR__ . '/' . $unprefixed;
    $candidates[] = __DIR__ . '/frontend/' . $unprefixed;

    foreach ($candidates as $filePath) {
        if (file_exists($filePath) && !is_dir($filePath)) {
            header('Content-Type: ' . $staticMap[$ext]);
            readfile($filePath);
            exit;
        }
    }
}

// Default fallback: Serve index page
if (file_exists(__DIR__ . '/index.html')) {
    header('Content-Type: text/html; charset=UTF-8');
    include __DIR__ . '/index.html';
    exit;
} elseif (file_exists(__DIR__ . '/frontend/index.html')) {
    header('Content-Type: text/html; charset=UTF-8');
    include __DIR__ . '/frontend/index.html';
    exit;
} else {
    http_response_code(404);
    echo "<h1>DevDharaAgro - 404 Not Found</h1><p>The requested page could not be located on the server.</p>";
}
