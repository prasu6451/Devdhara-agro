-- DevDharaAgro Database Schema
-- Database: `devdharaagro`



-- --------------------------------------------------------
-- Table structure for table `admin_users`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `admin_users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` VARCHAR(20) DEFAULT 'admin',
  `last_login` TIMESTAMP NULL DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default Admin Account (Username: admin, Password: admin123)
INSERT INTO `admin_users` (`username`, `email`, `password_hash`, `role`) 
SELECT 'admin', 'admin@devdharaagro.com', '$2y$12$zoFKyHNKokYkTDNtyJXeveNksjcm3GMHHWAplY1/9gKRy3.HPS6fa', 'superadmin'
WHERE NOT EXISTS (SELECT 1 FROM `admin_users` WHERE `username` = 'admin');

-- --------------------------------------------------------
-- Table structure for table `users` (Customer Accounts)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `full_name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `phone` VARCHAR(20) DEFAULT NULL,
  `password_hash` VARCHAR(255) NOT NULL,
  `address` TEXT DEFAULT NULL,
  `city` VARCHAR(50) DEFAULT NULL,
  `state` VARCHAR(50) DEFAULT NULL,
  `pincode` VARCHAR(10) DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default Demo Customer User (Email: john@example.com, Password: user123)
INSERT INTO `users` (`full_name`, `email`, `phone`, `password_hash`, `address`, `city`, `state`, `pincode`)
SELECT 'John Doe', 'john@example.com', '+91 98765 43210', '$2y$12$zoFKyHNKokYkTDNtyJXeveNksjcm3GMHHWAplY1/9gKRy3.HPS6fa', 'Farmhouse No. 12, Green Valley', 'Jaipur', 'Rajasthan', '302001'
WHERE NOT EXISTS (SELECT 1 FROM `users` WHERE `email` = 'john@example.com');

-- --------------------------------------------------------
-- Table structure for table `products`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `products` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `description` TEXT NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `price` DECIMAL(10,2) DEFAULT NULL,
  `image_url` VARCHAR(255) DEFAULT NULL,
  `status` ENUM('active', 'inactive') DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Table structure for table `inquiries`
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `inquiries` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT DEFAULT NULL,
  `name` VARCHAR(100) NOT NULL,
  `email` VARCHAR(100) NOT NULL,
  `phone` VARCHAR(20) DEFAULT NULL,
  `message` TEXT NOT NULL,
  `status` ENUM('new', 'read', 'replied') DEFAULT 'new',
  `admin_notes` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------
-- Sample agricultural products for Dhara Agro (Insert if empty)
-- --------------------------------------------------------
INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 1, 'Organic Wheat Seeds', 'High-yielding, certified organic wheat seeds processed using native farming methods. Ideal for organic farming.', 'Seeds', 450.00, 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 1);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 2, 'Natural Compost Fertilizer', 'Premium multi-nutrient enriched organic compost. Boosts soil health and enhances crop growth naturally.', 'Fertilizers', 280.00, 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 2);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 3, 'Drip Irrigation Kit', 'Complete modern drip irrigation set with pressure regulators, drippers, and micro tubes for water conservation.', 'Equipment', 3500.00, 'https://images.unsplash.com/photo-1463123081488-72993a2300e5?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 3);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 4, 'Organic Neem Pesticide', '100% cold-pressed neem oil concentrate. Eco-friendly solution to protect crops from bugs and insects.', 'Pesticides', 650.00, 'https://images.unsplash.com/photo-1592417817098-8f3d6eb19675?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 4);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 5, 'Premium Green Millet', 'Grade-A Bajra/Millet grains sourced from local organic fields. Highly nutritious.', 'Grains', 120.00, 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 5);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 6, 'Soil pH & Moisture Meter', '3-in-1 digital tester for soil pH, moisture levels, and sunlight exposure. Easy to use.', 'Equipment', 850.00, 'https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 6);

-- --------------------------------------------------------
-- Table structure for table `machinery` (Rent or Buy Fleet)
-- --------------------------------------------------------
CREATE TABLE IF NOT EXISTS `machinery` (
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
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed Sample Machinery Fleet
INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 1, 'DevDhara Smart Drone Sprayer', 'Best Seller', 'Autonomous precision drone with 16L payload tank. Ideal for liquid foliar fertilizer and neem spray over 25 acres/day.', 2500.00, 180000.00, 'https://images.unsplash.com/photo-1508962914676-134849a727f0?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 1);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 2, 'DevDhara Compact Tractor (45 HP)', 'Heavy Duty', 'High torque fuel-efficient 4WD engine with exceptional wetland traction. Multi-speed PTO for rotavator and trolley.', 4000.00, 450000.00, 'https://images.unsplash.com/photo-1594142393814-e58b3c7d66bf?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 2);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 3, 'DevDhara Combined Paddy Harvester', 'High Tech', 'High speed harvesting, threshing, and cleaning mechanism. Minimizes grain loss below 1.5% with rubber track mud mobility.', 6000.00, 720000.00, 'https://images.unsplash.com/photo-1595246140625-573b715d11dc?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 3);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 4, 'DevDhara Power Rotary Tiller', 'Efficient', 'Hardened boron steel blades for pulverizing stubborn clods and incorporating organic green manure into seed beds.', 1500.00, 65000.00, 'https://images.unsplash.com/photo-1593113598332-cd288d649433?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 4);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 5, 'DevDhara Laser Land Leveler', 'Water Saver', 'Millimeter-accurate laser grade transmitter and hydraulic scraper. Reduces irrigation water usage by 25-30% across flat fields.', 3000.00, 320000.00, 'https://images.unsplash.com/photo-1589923188900-85dae523342b?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 5);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 6, 'Automatic Drip Line Layer', 'Irrigation Tech', 'High speed mechanical lateral tube dispenser with simultaneous mulch film laying and bed forming for horticulture.', 2000.00, 140000.00, 'https://images.unsplash.com/photo-1463123081488-72993a2300e5?auto=format&fit=crop&q=80&w=400'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 6);

