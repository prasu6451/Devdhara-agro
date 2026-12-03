<?php
/**
 * Automatic Dynamic XML Sitemap Generator for DevDharaAgro
 * Routed via .htaccess / index.php at /sitemap.xml
 * Automatically includes all public pages and live product/machinery images from MySQL or JSON fallback.
 */

header('Content-Type: application/xml; charset=UTF-8');
header('X-Robots-Tag: noindex, follow');

require_once __DIR__ . '/../config/db.php';

// Dynamically detect protocol, host, and project base path
$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['SERVER_PORT'] ?? '') == 443)
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');
$scheme = $isHttps ? 'https' : 'http';
$host = $_SERVER['HTTP_HOST'] ?? 'localhost';

// Derive project base path from SCRIPT_NAME (strip /backend/api/sitemap.php or /index.php)
$scriptName = str_replace('\\', '/', $_SERVER['SCRIPT_NAME'] ?? '');
$basePath = preg_replace('#/(backend/api/sitemap\.php|index\.php)$#i', '', $scriptName);
$basePath = rtrim($basePath, '/');
$siteRoot = $scheme . '://' . $host . $basePath;

function xmlEscape($str) {
    return htmlspecialchars((string)$str, ENT_XML1 | ENT_QUOTES, 'UTF-8');
}

function toAbsoluteImageUrl($url, $siteRoot) {
    $url = trim((string)$url);
    if ($url === '') return '';
    if (preg_match('#^https?://#i', $url)) return $url;
    return $siteRoot . '/' . ltrim($url, '/');
}

function fileLastMod($path) {
    return is_file($path) ? gmdate('Y-m-d', filemtime($path)) : gmdate('Y-m-d');
}

// Fetch live active products & machinery for image sitemap entries and accurate <lastmod>
$products = [];
$machinery = [];
$productsLastMod = fileLastMod(__DIR__ . '/../../frontend/products.html');
$machineryLastMod = fileLastMod(__DIR__ . '/../../frontend/machinery.html');

try {
    $db = getDBConnection();

    $pStmt = $db->query("SELECT name, image_url, updated_at, created_at FROM products WHERE status = 'active' ORDER BY id ASC");
    $products = $pStmt->fetchAll() ?: [];
    foreach ($products as $p) {
        $ts = strtotime($p['updated_at'] ?: ($p['created_at'] ?: ''));
        if ($ts && gmdate('Y-m-d', $ts) > $productsLastMod) {
            $productsLastMod = gmdate('Y-m-d', $ts);
        }
    }

    $mStmt = $db->query("SELECT name, image_url, updated_at, created_at FROM machinery WHERE status = 'active' ORDER BY id ASC");
    $machinery = $mStmt->fetchAll() ?: [];
    foreach ($machinery as $m) {
        $ts = strtotime($m['updated_at'] ?: ($m['created_at'] ?: ''));
        if ($ts && gmdate('Y-m-d', $ts) > $machineryLastMod) {
            $machineryLastMod = gmdate('Y-m-d', $ts);
        }
    }
} catch (Exception $e) {
    $pFile = __DIR__ . '/../data/products.json';
    if (is_file($pFile)) {
        $allP = json_decode(file_get_contents($pFile), true) ?: [];
        $products = array_filter($allP, function($p) { return ($p['status'] ?? 'active') === 'active'; });
    }
    $mFile = __DIR__ . '/../data/machinery.json';
    if (is_file($mFile)) {
        $allM = json_decode(file_get_contents($mFile), true) ?: [];
        $machinery = array_filter($allM, function($m) { return ($m['status'] ?? 'active') === 'active'; });
    }
}

$homeLastMod = max(
    fileLastMod(__DIR__ . '/../../frontend/index.html'),
    $productsLastMod,
    $machineryLastMod
);
$consultationLastMod = fileLastMod(__DIR__ . '/../../frontend/consultation.html');

$pages = [
    [
        'loc'        => $siteRoot . '/',
        'lastmod'    => $homeLastMod,
        'changefreq' => 'daily',
        'priority'   => '1.0',
        'images'     => [
            [
                'loc'   => $siteRoot . '/images/hero-indian-farm.jpg',
                'title' => 'DevDharaAgro Sustainable Organic Farming in Assam, India'
            ],
            [
                'loc'   => $siteRoot . '/images/logo1.jpeg',
                'title' => 'DevDharaAgro Official Logo'
            ]
        ]
    ],
    [
        'loc'        => $siteRoot . '/products',
        'lastmod'    => $productsLastMod,
        'changefreq' => 'daily',
        'priority'   => '0.9',
        'images'     => array_values(array_filter(array_map(function($p) use ($siteRoot) {
            $abs = toAbsoluteImageUrl($p['image_url'] ?? '', $siteRoot);
            return $abs ? ['loc' => $abs, 'title' => $p['name'] ?? 'DevDharaAgro Product'] : null;
        }, $products)))
    ],
    [
        'loc'        => $siteRoot . '/consultation',
        'lastmod'    => $consultationLastMod,
        'changefreq' => 'weekly',
        'priority'   => '0.8',
        'images'     => []
    ],
    [
        'loc'        => $siteRoot . '/machinery',
        'lastmod'    => $machineryLastMod,
        'changefreq' => 'weekly',
        'priority'   => '0.8',
        'images'     => array_values(array_filter(array_map(function($m) use ($siteRoot) {
            $abs = toAbsoluteImageUrl($m['image_url'] ?? '', $siteRoot);
            return $abs ? ['loc' => $abs, 'title' => $m['name'] ?? 'DevDharaAgro Farm Machinery'] : null;
        }, $machinery)))
    ]
];

echo '<?xml version="1.0" encoding="UTF-8"?>' . "\n";
echo '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"' . "\n";
echo '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">' . "\n";

foreach ($pages as $page) {
    echo "  <url>\n";
    echo "    <loc>" . xmlEscape($page['loc']) . "</loc>\n";
    echo "    <lastmod>" . xmlEscape($page['lastmod']) . "</lastmod>\n";
    echo "    <changefreq>" . xmlEscape($page['changefreq']) . "</changefreq>\n";
    echo "    <priority>" . xmlEscape($page['priority']) . "</priority>\n";

    foreach ($page['images'] as $img) {
        echo "    <image:image>\n";
        echo "      <image:loc>" . xmlEscape($img['loc']) . "</image:loc>\n";
        echo "      <image:title>" . xmlEscape($img['title']) . "</image:title>\n";
        echo "    </image:image>\n";
    }

    echo "  </url>\n";
}

echo "</urlset>\n";
