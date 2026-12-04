-- CampusBite College Canteen Pre-Ordering System (MySQL / phpMyAdmin Schema & Seed Data)

CREATE DATABASE IF NOT EXISTS `college_canteen`
  DEFAULT CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `college_canteen`;

-- 1. Users Table (Students & Canteen Admin)
CREATE TABLE IF NOT EXISTS `users` (
  `id` VARCHAR(24) PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `email` VARCHAR(190) NOT NULL UNIQUE,
  `password` VARCHAR(255) NOT NULL,
  `role` ENUM('STUDENT', 'ADMIN') NOT NULL DEFAULT 'STUDENT',
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Foods Table (Menu Items)
CREATE TABLE IF NOT EXISTS `foods` (
  `id` VARCHAR(24) PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `category` VARCHAR(50) NOT NULL,
  `price` DECIMAL(10, 2) NOT NULL,
  `description` TEXT,
  `image` VARCHAR(500),
  `available` TINYINT(1) NOT NULL DEFAULT 1,
  `prep_time` INT NOT NULL DEFAULT 8,
  `tags` TEXT,
  `is_veg` TINYINT(1) NOT NULL DEFAULT 1,
  `spice_level` VARCHAR(50) DEFAULT 'Mild',
  `calories` INT NOT NULL DEFAULT 250,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Orders Table (Student Orders & Tracking)
CREATE TABLE IF NOT EXISTS `orders` (
  `id` VARCHAR(24) PRIMARY KEY,
  `order_number` VARCHAR(30) NOT NULL UNIQUE,
  `user_id` VARCHAR(24) NOT NULL,
  `items` LONGTEXT NOT NULL,
  `subtotal_amount` DECIMAL(10, 2) DEFAULT NULL,
  `discount_amount` DECIMAL(10, 2) NOT NULL DEFAULT 0,
  `coupon_code` VARCHAR(50) DEFAULT '',
  `total_amount` DECIMAL(10, 2) NOT NULL,
  `note` TEXT,
  `pickup_slot` VARCHAR(80) DEFAULT 'ASAP (10–15 mins)',
  `status` VARCHAR(30) NOT NULL DEFAULT 'PENDING',
  `rating` INT DEFAULT NULL,
  `review` TEXT,
  `created_at` DATETIME NOT NULL,
  `updated_at` DATETIME NOT NULL,
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Default Admin Account (Email: admin@canteen.com / Password: Admin@123)
INSERT IGNORE INTO `users` (`id`, `name`, `email`, `password`, `role`, `created_at`, `updated_at`) VALUES
('a628f6ff0cb7dde3027a8c29', 'Canteen Admin', 'admin@canteen.com', '$2a$10$fdvGCagwZ64kbbkQ3IUD..ND1smukt3QoDGeAsxfi8vqSzu55eZvq', 'ADMIN', NOW(), NOW());

-- Sample 26 Canteen Menu Items
INSERT IGNORE INTO `foods` (`id`, `name`, `category`, `price`, `description`, `image`, `available`, `prep_time`, `tags`, `is_veg`, `spice_level`, `calories`, `created_at`, `updated_at`) VALUES
('f10000000000000000000001', 'Classic Vada Pav', 'Snacks', 20.00, 'Mumbai''s favourite spiced potato vada in a soft pav with green & dry garlic chutneys and fried chili.', '/images/vada-pav.jpg', 1, 4, '["Popular","Spicy"]', 1, 'Spicy', 290, NOW(), NOW()),
('f10000000000000000000002', 'Samosa (2 pcs)', 'Snacks', 25.00, 'Golden crispy pastry filled with spiced potato and peas, served with tamarind chutney.', 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=700&q=80', 1, 4, '["Popular","Crispy"]', 1, 'Medium', 320, NOW(), NOW()),
('f10000000000000000000003', 'Veg Cheese Sandwich', 'Snacks', 55.00, 'Grilled triple-layer sandwich stuffed with fresh veggies, melted cheese, and mint mayo.', 'https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=700&q=80', 1, 6, '["Cheesy"]', 1, 'Mild', 380, NOW(), NOW()),
('f10000000000000000000004', 'Paneer Kathi Roll', 'Snacks', 85.00, 'Char-grilled spiced paneer cubes, crunchy onions, and mint sauce wrapped in flaky paratha.', 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=700&q=80', 1, 8, '["Popular","Filling"]', 1, 'Medium', 440, NOW(), NOW()),
('f10000000000000000000005', 'Masala Maggi Bowl', 'Snacks', 45.00, 'Steaming hot hostel-style masala noodles tossed with sweet corn, peas, and butter.', 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?w=700&q=80', 1, 6, '["Student Fav","Quick"]', 1, 'Medium', 340, NOW(), NOW()),
('f10000000000000000000006', 'Cheese Garlic Toast', 'Snacks', 60.00, 'Toasted herb-garlic bread topped with bubbling melted mozzarella and chili flakes (3 pcs).', '/images/cheese-garlic-toast.jpg', 1, 5, '["Crispy","Cheesy"]', 1, 'Mild', 360, NOW(), NOW()),
('f10000000000000000000007', 'Crispy Peri-Peri Fries', 'Snacks', 55.00, 'Golden thick-cut fries tossed in tangy peri-peri spice mix with ketchup and creamy mayo dip.', '/images/french-fries.jpg', 1, 5, '["Popular","Spicy"]', 1, 'Spicy', 390, NOW(), NOW()),
('f10000000000000000000008', 'Veg Manchurian Dry', 'Snacks', 75.00, 'Crispy vegetable dumplings tossed in wok-seared garlic, soy, and spring onion glaze.', '/images/veg-manchurian.jpg', 1, 8, '["Spicy","Crispy"]', 1, 'Spicy', 350, NOW(), NOW()),
('f10000000000000000000009', 'Masala Dosa', 'Meals', 65.00, 'Crispy golden rice crepe stuffed with spiced potato masala, coconut chutney, and hot sambar.', 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80', 1, 9, '["Popular","South Indian"]', 1, 'Medium', 420, NOW(), NOW()),
('f10000000000000000000010', 'Veg Fried Rice', 'Meals', 80.00, 'Wok-tossed fragrant rice with crunchy vegetables, spring onions, and mild soy-garlic spices.', 'https://images.unsplash.com/photo-1603133872878-684f208fb84b?w=700&q=80', 1, 10, '["Filling"]', 1, 'Mild', 480, NOW(), NOW()),
('f10000000000000000000011', 'Pav Bhaji (2 Pav)', 'Meals', 75.00, 'Rich spiced vegetable mash topped with coriander and butter, served with two toasted pavs and onions.', '/images/pav-bhaji.jpg', 1, 8, '["Popular","Buttery"]', 1, 'Medium', 510, NOW(), NOW()),
('f10000000000000000000012', 'Chole Bhature', 'Meals', 90.00, 'Punjabi spiced chickpea curry paired with two fluffy golden bhature, pickled chili, and onion rings.', '/images/chole-bhature.jpg', 1, 10, '["Popular","Spicy"]', 1, 'Spicy', 620, NOW(), NOW()),
('f10000000000000000000013', 'Idli Sambar (3 pcs)', 'Meals', 45.00, 'Soft steamed rice cakes served with lentil vegetable sambar and fresh coconut chutney.', 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=700&q=80', 1, 5, '["Light","Quick"]', 1, 'Mild', 270, NOW(), NOW()),
('f10000000000000000000014', 'Schezwan Hakka Noodles', 'Meals', 85.00, 'Fiery Indo-Chinese stir-fried noodles with bell peppers, cabbage, and house Schezwan sauce.', 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=700&q=80', 1, 10, '["Spicy","Filling"]', 1, 'Spicy', 490, NOW(), NOW()),
('f10000000000000000000015', 'Veg Biryani with Raita', 'Meals', 110.00, 'Aromatic basmati rice slow-cooked with saffron, veggies, cashews, and crispy onions with cool raita.', '/images/veg-biryani.jpg', 1, 10, '["Popular","Chef Special"]', 1, 'Medium', 540, NOW(), NOW()),
('f10000000000000000000016', 'Paneer Butter Masala & Naan', 'Meals', 125.00, 'Velvety tomato-cashew paneer gravy finished with cream, served with warm butter naan.', '/images/paneer-naan.jpg', 1, 12, '["Chef Special","Filling"]', 1, 'Mild', 610, NOW(), NOW()),
('f10000000000000000000017', 'Cold Coffee', 'Drinks', 45.00, 'Chilled thick blended coffee topped with chocolate drizzle for your break.', 'https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=700&q=80', 1, 3, '["Popular","Chilled"]', 1, 'Chilled', 190, NOW(), NOW()),
('f10000000000000000000018', 'Masala Tea', 'Drinks', 10.00, 'Freshly brewed Indian kadak chai infused with ginger, cardamom, and aromatic spices.', 'https://images.unsplash.com/photo-1571934811356-5cc061b6821f?w=700&q=80', 1, 2, '["Quick","Hot"]', 1, 'Hot', 90, NOW(), NOW()),
('f10000000000000000000019', 'Mango Lassi', 'Drinks', 50.00, 'Thick creamy Alphonso mango yogurt lassi topped with crushed pistachios.', '/images/mango-lassi.jpg', 1, 3, '["Popular","Chilled"]', 1, 'Chilled', 230, NOW(), NOW()),
('f10000000000000000000020', 'Fresh Lime Soda', 'Drinks', 30.00, 'Zesty sparkling lime cooler with your choice of sweet & salted masala twist.', 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=700&q=80', 1, 2, '["Quick","Refreshing"]', 1, 'Chilled', 85, NOW(), NOW()),
('f10000000000000000000021', 'Oreo Thick Shake', 'Drinks', 70.00, 'Rich cookies-and-cream milkshake topped with whipped cream, chocolate syrup, and Oreo cookie.', '/images/oreo-shake.jpg', 1, 4, '["Popular","Sweet"]', 1, 'Chilled', 380, NOW(), NOW()),
('f10000000000000000000022', 'Chocolate Brownie', 'Desserts', 40.00, 'Rich dark chocolate fudge brownie, crisp on top and soft in the centre.', 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=700&q=80', 1, 2, '["Popular","Sweet"]', 1, 'Sweet', 310, NOW(), NOW()),
('f10000000000000000000023', 'Gulab Jamun (2 pcs)', 'Desserts', 35.00, 'Warm melt-in-mouth khoya dumplings soaked in fragrant saffron-cardamom sugar syrup.', 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?w=700&q=80', 1, 2, '["Warm","Sweet"]', 1, 'Sweet', 280, NOW(), NOW()),
('f10000000000000000000024', 'Brownie Fudge Sundae', 'Desserts', 75.00, 'Warm chocolate brownie layered with vanilla ice cream scoop and rich hot fudge drizzle.', '/images/chocolate-sundae.jpg', 1, 4, '["Sweet","Chef Special"]', 1, 'Sweet', 430, NOW(), NOW()),
('f10000000000000000000025', 'Vada Pav & Chai Combo', 'Combos', 28.00, 'One Classic Vada Pav with chutneys paired alongside a steaming glass of Masala Cutting Chai.', '/images/vada-pav-chai-combo.jpg', 1, 4, '["Value Deal","Popular"]', 1, 'Medium', 380, NOW(), NOW()),
('f10000000000000000000026', 'Dosa & Cold Coffee Combo', 'Combos', 99.00, 'Crispy Masala Dosa meal paired with a chilled glass of Cold Coffee.', 'https://images.unsplash.com/photo-1668236543090-82eba5ee5976?w=700&q=80', 1, 9, '["Value Deal"]', 1, 'Medium', 610, NOW(), NOW());
