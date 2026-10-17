<?php
require_once __DIR__ . '/../backend/config/db.php';

try {
    $db = getDBConnection();
    
    // Create machinery table
    $sql = "CREATE TABLE IF NOT EXISTS `machinery` (
        `id` INT AUTO_INCREMENT PRIMARY KEY,
        `name` VARCHAR(150) NOT NULL,
        `badge` VARCHAR(50) DEFAULT 'Featured',
        `description` TEXT NOT NULL,
        `rent_price` DECIMAL(10,2) NOT NULL,
        `buy_price` DECIMAL(10,2) NOT NULL,
        `image_url` VARCHAR(255) NOT NULL,
        `status` ENUM('active', 'inactive') DEFAULT 'active',
        `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;";
    
    $db->exec($sql);
    echo "Machinery table ready in MySQL.\n";

    // Initial 6 machines
    $initialMachines = [
        [
            'id' => 1,
            'name' => 'DevDhara Smart Drone Sprayer',
            'badge' => 'Best Seller',
            'description' => 'Autonomous precision drone with 16L payload tank. Ideal for liquid foliar fertilizer and neem spray over 25 acres/day.',
            'rent_price' => 2500.00,
            'buy_price' => 180000.00,
            'image_url' => 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&q=80&w=400',
            'status' => 'active'
        ],
        [
            'id' => 2,
            'name' => 'DevDhara Compact Tractor (45 HP)',
            'badge' => 'Heavy Duty',
            'description' => 'High torque fuel-efficient 4WD engine with exceptional wetland traction. Multi-speed PTO for rotavator and trolley.',
            'rent_price' => 4000.00,
            'buy_price' => 450000.00,
            'image_url' => 'https://images.unsplash.com/photo-1594142393814-e58b3c7d66bf?auto=format&fit=crop&q=80&w=400',
            'status' => 'active'
        ],
        [
            'id' => 3,
            'name' => 'DevDhara Combined Paddy Harvester',
            'badge' => 'High Tech',
            'description' => 'High speed harvesting, threshing, and cleaning mechanism. Minimizes grain loss below 1.5% with rubber track mud mobility.',
            'rent_price' => 6000.00,
            'buy_price' => 720000.00,
            'image_url' => 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&q=80&w=400',
            'status' => 'active'
        ],
        [
            'id' => 4,
            'name' => 'DevDhara Power Rotary Tiller',
            'badge' => 'Efficient',
            'description' => 'Hardened boron steel blades for pulverizing stubborn clods and incorporating organic green manure into seed beds.',
            'rent_price' => 1500.00,
            'buy_price' => 65000.00,
            'image_url' => 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=400',
            'status' => 'active'
        ],
        [
            'id' => 5,
            'name' => 'DevDhara Laser Land Leveler',
            'badge' => 'Water Saver',
            'description' => 'Millimeter-accurate laser grade transmitter and hydraulic scraper. Reduces irrigation water usage by 25-30% across flat fields.',
            'rent_price' => 3000.00,
            'buy_price' => 320000.00,
            'image_url' => 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&q=80&w=400',
            'status' => 'active'
        ],
        [
            'id' => 6,
            'name' => 'Automatic Drip Line Layer',
            'badge' => 'Irrigation Tech',
            'description' => 'High speed mechanical lateral tube dispenser with simultaneous mulch film laying and bed forming for horticulture.',
            'rent_price' => 2000.00,
            'buy_price' => 140000.00,
            'image_url' => 'https://images.unsplash.com/photo-1463123081488-72993a2300e5?auto=format&fit=crop&q=80&w=400',
            'status' => 'active'
        ]
    ];

    $checkStmt = $db->prepare("SELECT id FROM `machinery` WHERE `id` = :id LIMIT 1");
    $insertStmt = $db->prepare("INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`, `status`) VALUES (:id, :name, :badge, :description, :rent_price, :buy_price, :image_url, :status)");

    foreach ($initialMachines as $m) {
        $checkStmt->execute([':id' => $m['id']]);
        if (!$checkStmt->fetch()) {
            $insertStmt->execute([
                ':id' => $m['id'],
                ':name' => $m['name'],
                ':badge' => $m['badge'],
                ':description' => $m['description'],
                ':rent_price' => $m['rent_price'],
                ':buy_price' => $m['buy_price'],
                ':image_url' => $m['image_url'],
                ':status' => $m['status']
            ]);
            echo "Inserted machine: {$m['name']}\n";
        }
    }

    $count = $db->query("SELECT COUNT(*) as cnt FROM `machinery`")->fetch()['cnt'];
    echo "Total machines in DB: {$count}\n";

    // Also write to backend/data/machinery.json as local fallback
    $jsonPath = __DIR__ . '/../backend/data/machinery.json';
    file_put_contents($jsonPath, json_encode($initialMachines, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
    echo "Seeded backend/data/machinery.json fallback with " . count($initialMachines) . " machines.\n";

} catch (Exception $e) {
    echo "Migration error: " . $e->getMessage() . "\n";
}
