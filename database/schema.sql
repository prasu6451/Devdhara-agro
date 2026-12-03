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

-- Default Admin Account (Username: admin)
INSERT INTO `admin_users` (`username`, `email`, `password_hash`, `role`) 
SELECT 'admin', 'admin@devdharaagro.com', '$2y$10$TFXl6VEMrsT3xuZzNktdXOPhycE4aEE1R8zxhG//OfIXbToM3APTG', 'superadmin'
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
SELECT 'John Doe', 'john@example.com', '+91 98765 43210', '$2y$10$XhYzbIoCbSumzGzRBnmhOOI/KigatUo5lXpegxRFZgiQQG.RtkUC.', 'Farmhouse No. 12, Green Valley', 'Jaipur', 'Rajasthan', '302001'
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
SELECT 1, 'Organic Wheat Seeds', 'High-yielding, certified organic wheat seeds processed using native farming methods. Ideal for organic farming.', 'Seeds', 450.00, 'images/prod-wheat-seeds.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 1);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 2, 'Natural Compost Fertilizer', 'Premium multi-nutrient enriched organic compost. Boosts soil health and enhances crop growth naturally.', 'Fertilizers', 280.00, 'images/prod-compost.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 2);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 3, 'Drip Irrigation Kit', 'Complete modern drip irrigation set with pressure regulators, drippers, and micro tubes for water conservation.', 'Equipment', 3500.00, 'images/prod-drip-irrigation.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 3);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 4, 'Organic Neem Pesticide', '100% cold-pressed neem oil concentrate. Eco-friendly solution to protect crops from bugs and insects.', 'Pesticides', 650.00, 'images/prod-neem-pesticide.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 4);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 5, 'Premium Green Millet', 'Grade-A Bajra/Millet grains sourced from local organic fields. Highly nutritious.', 'Grains', 120.00, 'images/prod-green-millet.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 5);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 6, 'Soil pH & Moisture Meter', '3-in-1 digital tester for soil pH, moisture levels, and sunlight exposure. Easy to use.', 'Equipment', 850.00, 'images/prod-soil-meter.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 6);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 7, 'Fresh Ginger', 'Farm-fresh, aromatic Indian ginger rhizomes harvested directly from Northeast India. Rich in natural oil and pungent flavor.', 'Spices', NULL, 'images/prod-fresh-ginger.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 7);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 8, 'Fresh Turmeric (Local & Lakadong)', 'Freshly harvested raw turmeric rhizomes available in Local and GI-tagged high-curcumin Lakadong varieties.', 'Spices', NULL, 'images/prod-fresh-turmeric.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 8);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 9, 'Dried Ginger', 'Sun-dried whole Indian ginger (Sonth) with strong aroma and long shelf life, ideal for spices, Ayurveda, and wholesale supply.', 'Spices', NULL, 'images/prod-dried-ginger.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 9);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 10, 'Dried Turmeric (Finger, Powder & Chips) - Local & Lakadong', 'Premium dried turmeric available as whole fingers, finely milled powder, and dehydrated chips in both Local and high-curcumin Lakadong grades.', 'Spices', NULL, 'images/prod-dried-turmeric.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 10);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 11, 'Large Cardamom', 'Authentic Himalayan & Northeast Indian black cardamom (Badi Elaichi) pods with deep smoky aroma and bold essential oil content.', 'Spices', NULL, 'images/prod-large-cardamom.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 11);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 12, 'Dry Chillies', 'Sun-cured fiery red Indian dry chillies known for rich natural color, crisp texture, and authentic spice heat.', 'Spices', NULL, 'images/prod-dry-chillies.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 12);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 13, 'Black Pepper', 'Bold, sun-dried Indian black peppercorns (Kali Mirch) with high piperine content and sharp, earthy aroma.', 'Spices', NULL, 'images/prod-black-pepper.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 13);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 14, 'Mustard Seeds', 'Cleaned, oil-rich Indian mustard seeds (Sarson / Rai) sourced from local farms for cold-pressed oil extraction and culinary use.', 'Seeds', NULL, 'images/prod-mustard-seeds.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 14);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 15, 'Star Anise', 'Whole eight-pointed aromatic Indian star anise (Chakri Phool) prized for masala blends, teas, and essential oils.', 'Spices', NULL, 'images/prod-star-anise.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 15);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 16, 'Cinnamon (Unpolished, Polished, Double Polished & Powder)', 'Aromatic Indian cinnamon bark (Dalchini) offered in unpolished, polished, double-polished quills, and finely ground powder.', 'Spices', NULL, 'images/prod-cinnamon.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 16);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 17, 'Sesame', 'High-purity Indian sesame seeds (Til) with rich nutty flavor and high natural oil yield for food and oil mills.', 'Seeds', NULL, 'images/prod-sesame.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 17);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 18, 'Rice', 'Premium farm-sourced Indian rice varieties including aromatic Joha and traditional Assam rice, cleanly milled and graded.', 'Grains', NULL, 'images/prod-rice.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 18);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 19, 'Black Rice', 'Nutrient-dense Northeast Indian Black Rice (Chak-Hao) rich in antioxidants, anthocyanins, and natural nutty fragrance.', 'Grains', NULL, 'images/prod-black-rice.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 19);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 20, 'Broom Grass', 'Natural hill-grown Northeast Indian broom grass (Phool Jhadu / Thysanolaena maxima) dried and bundled for commercial supply.', 'Natural Produce', NULL, 'images/prod-broom-grass.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 20);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 21, 'Bamboo', 'Sustainably harvested Assam bamboo culms ideal for eco-construction, furniture, handicrafts, and agricultural fencing.', 'Natural Produce', NULL, 'images/prod-bamboo.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 21);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 22, 'King Chilli (Fresh, Powder & Dry)', 'Authentic GI-tagged Northeast Indian Bhut Jolokia (King Chilli) available fresh, smoke-dried, and finely ground powder.', 'Spices', NULL, 'images/prod-king-chilli.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 22);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 23, 'Long Pepper', 'Traditional Indian long pepper (Pipli / Piper longum) spikes prized in Ayurvedic formulations and authentic spice blends.', 'Spices', NULL, 'images/prod-long-pepper.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 23);

INSERT INTO `products` (`id`, `name`, `description`, `category`, `price`, `image_url`)
SELECT 24, 'Bay Leaf', 'Hand-picked aromatic Indian bay leaves (Tejpatta / Cinnamomum tamala) sun-dried to lock in natural essential oils.', 'Spices', NULL, 'images/prod-bay-leaf.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `products` WHERE `id` = 24);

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
SELECT 1, 'DevDhara Smart Drone Sprayer', 'Best Seller', 'Autonomous precision drone with 16L payload tank. Ideal for liquid foliar fertilizer and neem spray over 25 acres/day.', 2500.00, 180000.00, 'images/mach-drone-sprayer.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 1);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 2, 'DevDhara Compact Tractor (45 HP)', 'Heavy Duty', 'High torque fuel-efficient 4WD engine with exceptional wetland traction. Multi-speed PTO for rotavator and trolley.', 4000.00, 450000.00, 'images/mach-compact-tractor.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 2);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 3, 'DevDhara Combined Paddy Harvester', 'High Tech', 'High speed harvesting, threshing, and cleaning mechanism. Minimizes grain loss below 1.5% with rubber track mud mobility.', 6000.00, 720000.00, 'images/mach-paddy-harvester.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 3);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 4, 'DevDhara Power Rotary Tiller', 'Efficient', 'Hardened boron steel blades for pulverizing stubborn clods and incorporating organic green manure into seed beds.', 1500.00, 65000.00, 'images/mach-rotary-tiller.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 4);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 5, 'DevDhara Laser Land Leveler', 'Water Saver', 'Millimeter-accurate laser grade transmitter and hydraulic scraper. Reduces irrigation water usage by 25-30% across flat fields.', 3000.00, 320000.00, 'images/mach-laser-leveler.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 5);

INSERT INTO `machinery` (`id`, `name`, `badge`, `description`, `rent_price`, `buy_price`, `image_url`)
SELECT 6, 'Automatic Drip Line Layer', 'Irrigation Tech', 'High speed mechanical lateral tube dispenser with simultaneous mulch film laying and bed forming for horticulture.', 2000.00, 140000.00, 'images/mach-drip-layer.jpg'
WHERE NOT EXISTS (SELECT 1 FROM `machinery` WHERE `id` = 6);

