<?php
/**
 * Dynamic robots.txt Generator for DevDharaAgro
 * Routed via .htaccess / index.php at /robots.txt
 */

header('Content-Type: text/plain; charset=UTF-8');

$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['SERVER_PORT'] ?? '') == 443)
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
$scheme = $isHttps ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';

$scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '');
$basePath = preg_replace('#/(backend/api/robots\.php|index\.php)$#i', '', $scriptName);
$basePath = rtrim($basePath, '/');
$siteRoot = $scheme . '://' . $host . $basePath;

echo "User-agent: *\n";
echo "Allow: /\n";
echo "Allow: /products\n";
echo "Allow: /consultation\n";
echo "Allow: /machinery\n";
echo "Allow: /images/\n";
echo "Allow: /Uploads/\n";
echo "\n";
echo "Disallow: /admin/\n";
echo "Disallow: /backend/\n";
echo "Disallow: /database/\n";
echo "Disallow: /account\n";
echo "\n";
echo "Sitemap: " . $siteRoot . "/sitemap.xml\n";
