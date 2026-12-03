<?php
/**
 * Backend Entry Point / Diagnostics Page
 * Checks database connection and displays API endpoint status.
 */

header("Access-Control-Allow-Origin: *");
header("Content-Type: text/html; charset=UTF-8");

require_once __DIR__ . '/config/db.php';

$dbStatus = "Offline / Error";
$dbClass = "offline";
$dbDetails = "";

try {
    $db = getDBConnection();
    // Test query
    $stmt = $db->query("SELECT 1");
    if ($stmt) {
        $dbStatus = "Connected successfully!";
        $dbClass = "online";
    }
} catch (Exception $e) {
    $dbDetails = $e->getMessage();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>DevDharaAgro Backend Status</title>
    <style>
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 800px;
            margin: 0 auto;
            padding: 40px 20px;
            background-color: #f4f6f8;
        }
        .container {
            background-color: #fff;
            padding: 30px;
            border-radius: 12px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.05);
        }
        h1 {
            color: #2e7d32;
            margin-top: 0;
            border-bottom: 2px solid #e8f5e9;
            padding-bottom: 10px;
        }
        .status-card {
            padding: 15px;
            border-radius: 8px;
            margin: 20px 0;
            font-weight: 500;
        }
        .status-card.online {
            background-color: #e8f5e9;
            color: #2e7d32;
            border: 1px solid #c8e6c9;
        }
        .status-card.offline {
            background-color: #ffebee;
            color: #c62828;
            border: 1px solid #ffcdd2;
        }
        .endpoints-list {
            background: #fafafa;
            padding: 15px;
            border-radius: 8px;
            border: 1px solid #eaeaea;
        }
        code {
            background-color: #eee;
            padding: 2px 6px;
            border-radius: 4px;
            font-family: SFMono-Regular, Consolas, "Liberation Mono", Menlo, monospace;
            font-size: 0.9em;
        }
        a {
            color: #1976d2;
            text-decoration: none;
        }
        a:hover {
            text-decoration: underline;
        }
        .footer {
            margin-top: 30px;
            font-size: 0.85em;
            color: #666;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="container">
        <h1>🌱 DevDharaAgro Backend Portal</h1>
        <p>This is the backend API system for the DevDharaAgro agricultural platform.</p>
        
        <h2>Database Connection Status</h2>
        <div class="status-card <?php echo $dbClass; ?>">
            Database: <strong><?php echo $dbStatus; ?></strong>
            <?php if (!empty($dbDetails)): ?>
                <br><small style="margin-top: 5px; display: block; font-weight: normal;"><?php echo htmlspecialchars($dbDetails); ?></small>
            <?php endif; ?>
        </div>

        <h2>Available API Endpoints</h2>
        <ul class="endpoints-list">
            <li>
                <strong>GET Product List:</strong> 
                <a href="api/get_products.php" target="_blank"><code>backend/api/get_products.php</code></a>
                <br><span style="font-size: 0.9em; color: #666;">Fetches active agricultural products (falls back to local JSON if DB is offline).</span>
            </li>
            <li style="margin-top: 15px;">
                <strong>GET Machinery Fleet:</strong> 
                <a href="api/get_machinery.php" target="_blank"><code>backend/api/get_machinery.php</code></a>
                <br><span style="font-size: 0.9em; color: #666;">Fetches active farm machinery available for rent or purchase.</span>
            </li>
            <li style="margin-top: 15px;">
                <strong>POST Submit Inquiry:</strong> 
                <code>backend/api/submit_inquiry.php</code>
                <br><span style="font-size: 0.9em; color: #666;">Accepts name, email, phone, and message. Saves to DB, or locally to JSON if DB is offline.</span>
            </li>
            <li style="margin-top: 15px;">
                <strong>Customer Auth &amp; Profile:</strong> 
                <code>backend/api/user_auth.php</code>
                <br><span style="font-size: 0.9em; color: #666;">Handles registration, login, logout, profile updates, and inquiry history.</span>
            </li>
            <li style="margin-top: 15px;">
                <strong>Admin Management APIs:</strong> 
                <code>admin_auth.php</code>, <code>admin_stats.php</code>, <code>admin_products.php</code>, <code>admin_machinery.php</code>, <code>admin_inquiries.php</code>, <code>admin_users.php</code>, <code>admin_upload.php</code>, <code>admin_setup_db.php</code>
            </li>
        </ul>
        
        <p style="margin-top: 30px;">
            <a href="../">&larr; Go to Website</a> &nbsp;&bull;&nbsp; <a href="../admin/">Open Admin Panel &rarr;</a>
        </p>

        <div class="footer">
            DevDharaAgro API Portal &bull; Running on PHP <?php echo phpversion(); ?>
        </div>
    </div>
</body>
</html>
