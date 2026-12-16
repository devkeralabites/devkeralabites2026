-- Kerala Bites Complete Database Seed Export
-- Select your target database in phpMyAdmin / MySQL Workbench / CLI before running:
-- USE your_database_name;

-- ── Products ─────────────────────────────────────────────────────────────────
INSERT IGNORE INTO products
  (id, product_code, slug, name, subtitle, description, category, spice_level, weight_label, price_inr, compare_at_inr, badge, accent, image, images, stock, is_featured, ingredients)
VALUES
  (1, 'KB-001', 'banana-chips-150-g', 'Banana Chips', 'Traditional Style · 150 g', 'Thinly sliced raw Kerala Nendran bananas kettle-cooked in pure coconut oil and lightly dusted with sea salt and turmeric. Crisp, golden, and unmistakably nostalgic.', 'chips', 'mild', '150 g', 110, 130, 'KB Choice', '#b4cd72', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797019002/kerala-bites/uctkw13q3jxjearadswd.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797019002/kerala-bites/uctkw13q3jxjearadswd.webp"]', 8, 1, 'Kerala Nendran Bananas, Pure Coconut Oil, Turmeric, Sea Salt.'),
  (2, 'KB-002', 'banana-chips-green-kanthari', 'Banana Chips', 'Green Kanthari · 150 g', 'Golden Nendran banana chips tossed with crushed bird''s eye green kanthari chillies, curry leaves, and garlic. A sharp, vibrant Kerala heat that sneaks up cleanly.', 'chips', 'fiery', '150 g', 99, 115, 'Fiery Heat', '#98b54f', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252303/kerala-bites/gr5n1ckvs999kxbxorwe.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252303/kerala-bites/gr5n1ckvs999kxbxorwe.webp"]', 162, 1, 'Nendran Bananas, Coconut Oil, Green Kanthari Chilli, Curry Leaves, Sea Salt.'),
  (3, 'KB-003', 'banana-chips-sweet-ripened', 'Banana Chips', 'Sweet Ripened · 150 g', 'Naturally sweet, sun-ripened Nendran bananas sliced thick and fried crisp for caramelized edges and mellow tropical richness—no refined sugar needed.', 'chips', 'sweet', '150 g', 110, 210, NULL, '#efd06c', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252490/kerala-bites/ekdt6h2r9c6cl2cazivi.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252490/kerala-bites/ekdt6h2r9c6cl2cazivi.webp"]', 54, 1, 'Ripened Nendran Bananas, Pure Coconut Oil.'),
  (4, 'KB-004', 'banana-chips-french-salt-pepper', 'Banana Chips', 'French Salt & Pepper · 150 g', 'Our crunchiest Nendran batch seasoned with flaky sea salt and freshly cracked Malabar black pepper. Balanced, aromatic, and built for chai-time bowls.', 'chips', 'medium', '150 g', 99, 199, NULL, '#a9cfca', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252530/kerala-bites/k22jnprkoihsqbdhbqxc.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252530/kerala-bites/k22jnprkoihsqbdhbqxc.webp"]', 71, 1, 'Nendran Bananas, Coconut Oil, Cracked Malabar Black Pepper, Sea Salt.'),
  (5, 'KB-005', 'kerala-maduraseva-traditional', 'Kerala Maduraseva', 'Traditional Style · 170 g', 'Crunchy golden sev strands coated in warm palm jaggery, cardamom, and dry ginger. Sweet, spiced, and impossible to stop after one handful.', 'sweets', 'sweet', '170 g', 65, 95, 'Classic Sweet', '#d9a9bf', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252791/kerala-bites/jueds2rbf8djahgrhdnj.png', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252791/kerala-bites/jueds2rbf8djahgrhdnj.png"]', 95, 1, 'Gram Flour, Rice Flour, Palm Jaggery, Cardamom, Dry Ginger, Coconut Oil.'),
  (6, 'KB-006', 'pepper-peanut-candy', 'Pepper Peanut Candy', 'Peanuts, jaggery & black pepper · 150 g', 'Roasted crunchy peanuts bound in dark Kerala jaggery and finished with a crack of black pepper for a bold sweet-heat snap.', 'sweets', 'medium', '150 g', 85, 105, NULL, '#ddbd92', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252819/kerala-bites/sksyjjhiznz8wzdkif3g.png', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252819/kerala-bites/sksyjjhiznz8wzdkif3g.png"]', 48, 1, 'Roasted Peanuts, Cane & Palm Jaggery, Malabar Black Pepper.'),
  (7, 'KB-007', 'sweet-potato-kandhari-stick', 'Sweet Potato Kandhari Stick', 'Sweet potato with Kandhari chilli · 180 g', 'Crisp hand-cut sweet potato sticks glazed with fiery green kanthari spice in a reusable pantry jar.', 'jars', 'fiery', '180 g', 120, 150, 'Jar Pack', '#e1dccf', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252958/kerala-bites/ffp4ggd1oamzstzl6acf.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797252958/kerala-bites/ffp4ggd1oamzstzl6acf.webp"]', 40, 0, 'Sweet Potato, Coconut Oil, Kanthari Chilli, Curry Leaves, Rock Salt.'),
  (8, 'KB-008', 'chilli-potato-stick', 'Chilli Potato Stick', 'Potato sticks with chilli · 180 g', 'Matchstick potato crunch tossed in Kashmiri red chilli, roasted cumin, and sea salt. A crowd-favourite jar that disappears first.', 'jars', 'medium', '180 g', 115, 215, 'Bestseller', '#f4e5c7', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797253067/kerala-bites/i4wsrz8e9wlx2gqjo8tw.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797253067/kerala-bites/i4wsrz8e9wlx2gqjo8tw.webp"]', 56, 0, 'Potatoes, Cold-Pressed Oil, Red Chilli, Cumin, Sea Salt.'),
  (9, 'KB-009', 'black-sesame-balls', 'Black Sesame Balls', 'Black sesame and jaggery · 200 g', 'Slow-roasted black sesame seeds hand-rolled with rich molten jaggery and a pinch of dry ginger—traditional Ellunda crafted in small batches.', 'chips', 'fiery', '200 g', 130, 160, NULL, '#eadcc6', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797253689/kerala-bites/isjzxonwx0hyo50nruyp.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797253689/kerala-bites/isjzxonwx0hyo50nruyp.webp"]', 44, 0, 'Black Sesame Seeds, Unrefined Jaggery, Cardamom, Dry Ginger.'),
  (10, 'KB-010', 'white-sesame-balls', 'White Sesame Balls', 'Traditional white sesame sweets · 200 g', 'Nutty toasted white sesame spheres sweetened with golden jaggery for a delicate, crisp bite after meals or with evening tea.', 'sweets', 'sweet', '200 g', 130, 150, NULL, '#eadcc6', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797254131/kerala-bites/cg31pk7equcy2pgnnnmp.png', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797254131/kerala-bites/cg31pk7equcy2pgnnnmp.png"]', 38, 0, 'White Sesame Seeds, Golden Jaggery, Green Cardamom.'),
  (11, 'KB-011', 'jackfruit-chips', 'Jackfruit Chips', 'Crisp jackfruit slices · 150 g', 'Seasonal Kerala Chakka Varatti chips—hand-shredded raw jackfruit pods fried in pure coconut oil with just a pinch of sea salt.', 'jars', 'mild', '150 g', 145, 205, 'Seasonal', '#f4e5c7', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797253508/kerala-bites/s46wiihqosyhxlo3jkwl.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797253508/kerala-bites/s46wiihqosyhxlo3jkwl.webp"]', 32, 0, 'Raw Kerala Jackfruit, Pure Coconut Oil, Sea Salt.'),
  (12, 'KB-012', 'potato-pudina-stick', 'Potato Pudina Stick', 'Mint-flavoured potato sticks · 180 g', 'Feather-light potato sticks coated in garden mint, tang, and gentle black salt for a bright, cooling crunch.', 'jars', 'mild', '180 g', 110, 120, NULL, '#e1dccf', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797253417/kerala-bites/vsldarxe9cjbpoac5hqt.webp', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797253417/kerala-bites/vsldarxe9cjbpoac5hqt.webp"]', 49, 0, 'Potatoes, Cold-Pressed Oil, Dried Mint (Pudina), Amchur, Black Salt.'),
  (13, 'KB-013', 'sweet-potato-stick', 'Sweet Potato Stick', 'Crisp sweet potato sticks · 180 g', 'Naturally sweet crimson sweet potato crisps cut into thin batons and lightly salted to let the earthy sweetness shine.', 'jars', 'mild', '180 g', 115, NULL, NULL, '#e1dccf', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797254172/kerala-bites/gptbtvckzu99gdewef0h.png', '["https://res.cloudinary.com/m8n2mi0k/image/upload/v1797254172/kerala-bites/gptbtvckzu99gdewef0h.png"]', 76, 0, 'Sweet Potato, Pure Coconut Oil, Sea Salt.');

-- ── Product Weight Variants ──────────────────────────────────────────────────
INSERT IGNORE INTO product_variants
  (id, product_id, weight_label, price_inr, compare_at_inr, stock, sort_order)
VALUES
  (1, 1, '150 g', 110, 130, 8, 1),
  (2, 2, '150 g', 99, 115, 162, 1),
  (3, 3, '150 g', 110, 210, 54, 1),
  (4, 4, '150 g', 99, 199, 71, 1),
  (5, 5, '170 g', 65, 95, 95, 1),
  (6, 6, '150 g', 85, 105, 48, 1),
  (7, 7, '180 g', 120, 150, 40, 1),
  (8, 8, '180 g', 115, 215, 56, 1),
  (9, 9, '200 g', 130, 160, 44, 1),
  (10, 10, '200 g', 130, 150, 38, 1),
  (11, 11, '150 g', 145, 205, 32, 1),
  (12, 12, '180 g', 110, 120, 49, 1),
  (13, 13, '180 g', 115, NULL, 76, 1);

-- ── Storefront Content, Banners, Logos, Principles & FAQs ───────────────────
INSERT IGNORE INTO site_content
  (id, section, content_key, title, subtitle, body, image, cta_label, cta_href, sort_order, is_active)
VALUES
  (1, 'brand', 'brand_identity', 'Kerala Bites', 'The Friends'' Food Company · Kerala, India', 'Chathannoor, Kollam, Kerala · Razorpay Secured', '/logo/logo.webp', '+91 99957 99177', 'tel:+919995799177', 1, 1),
  (2, 'brand', 'footer_logo', 'Kerala Bites Footer Logo', 'The Friends'' Food Company', NULL, '/logo/Kerala%20Bites%20Friends%E2%80%99%20Food%20Logo.png', NULL, '/', 2, 1),
  (3, 'announcement', 'announcement_bar', 'Mom''s recipe. Loved worldwide.', 'The Friends'' Food Company · Kerala, India', NULL, NULL, NULL, NULL, 1, 1),
  (5, 'marquee', 'marquee_01', 'Ridiculously crunchy', NULL, NULL, NULL, NULL, NULL, 1, 1),
  (6, 'marquee', 'marquee_02', 'Real ingredients', NULL, NULL, NULL, NULL, NULL, 2, 1),
  (7, 'marquee', 'marquee_03', 'Big bold flavors', NULL, NULL, NULL, NULL, NULL, 3, 1),
  (8, 'marquee', 'marquee_04', 'Good vibes only', NULL, NULL, NULL, NULL, NULL, 4, 1),
  (9, 'story', 'home_story', 'We take snacks seriously. Ourselves? Not so much.', 'A better kind of crunch', 'Kerala Bites brings familiar Kerala recipes to the snack shelf. Find traditional banana chips, fiery green kanthari, and sweet favourites like maduraseva and pepper peanut candy.', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797257157/kerala-bites/home_story.webp', 'Read our story', '/story', 1, 1),
  (10, 'banner', 'crowd_pleaser', 'Can''t pick one? Don''t.', 'The crowd pleaser', 'Start with the original, try the heat of green kanthari, or go for sweet ripened banana chips.', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797257740/kerala-bites/crowd_pleaser.png', 'Explore the flavours', '/shop', 1, 1),
  (11, 'newsletter', 'home_newsletter', 'Get the good stuff.', 'Join the snack pack', 'Fresh drops, hot deals, and crunchy news. No spam—unless it''s a new flavor.', NULL, 'Join newsletter', '/api/newsletter', 1, 1),
  (12, 'story_page', 'story_hero', 'Mom''s recipe. Loved worldwide.', 'The Friends'' Food Company · Kerala, India', 'Kerala Bites started in Chathannoor, Kollam with a simple obsession: bottle the unmistakable crunch of home-kitchen Nendran banana chips, fiery kanthari, and warm jaggery sweets without cutting corners.', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797259026/kerala-bites/story_hero.png', 'Shop all snacks', '/shop', 1, 1),
  (13, 'principles', 'principle_01', 'Traditional Kerala recipes', '01', 'Every batch starts with hand-selected Nendran bananas, palm jaggery, and freshly ground spices sourced from trusted farms around Kollam.', NULL, NULL, NULL, 1, 1),
  (14, 'principles', 'principle_02', 'No weird stuff', '02', 'Pure coconut oil, sea salt, turmeric, and real chillies—zero artificial colours, zero synthetic flavour dust, and zero preservatives.', NULL, NULL, NULL, 2, 1),
  (15, 'principles', 'principle_03', 'Maximum crunch', '03', 'Small-batch frying and immediate nitrogen-sealed packing lock in crispness from our Chathannoor kitchen straight to your doorstep.', NULL, NULL, NULL, 3, 1),
  (16, 'faq', 'faq_01', 'What oil do you fry your banana chips in?', NULL, 'Our traditional Kerala banana chips, kanthari chips, and jackfruit chips are cooked in 100% pure coconut oil for authentic aroma and snap.', NULL, NULL, NULL, 1, 1),
  (17, 'faq', 'faq_02', 'How long do snacks stay crunchy after delivery?', NULL, 'Unopened packs stay fresh and crisp for 60–90 days. Once opened, store them in an airtight jar (or enjoy our resealable jar collection).', NULL, NULL, NULL, 2, 1),
  (18, 'faq', 'faq_03', 'Do you ship outside Kerala?', NULL, 'Yes! We dispatch pan-India from Chathannoor, Kollam within 24 hours of order confirmation. Orders ₹499 and above ship free.', NULL, NULL, NULL, 3, 1),
  (19, 'faq', 'faq_04', 'Which payment methods are supported?', NULL, 'We accept UPI (GPay, PhonePe, Paytm), Credit/Debit cards, and NetBanking through Razorpay, plus Cash on Delivery across serviceable PIN codes.', NULL, NULL, NULL, 4, 1),
  (58, 'hero', 'home_hero', 'Pure crunch, the Kerala way.', 'The Friends Food Company', 'From golden banana chips to traditional maduraseva, discover Kerala favourites made for passing around—or keeping all to yourself.', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797257683/kerala-bites/home_hero.png', 'Shop all snacks', '/shop', 1, 1),
  (78, 'hero', 'hero_1797016147038', 'SWEET POTATTO STICK', 'KERALA BITES', 'From golden banana chips to traditional maduraseva, discover Kerala favourites made for passing around—or keeping all to yourself.', 'https://res.cloudinary.com/m8n2mi0k/image/upload/v1797254469/kerala-bites/hero_1797016147038.png', 'Shop now', '/shop', 2, 1);

-- ── Weight Labels ────────────────────────────────────────────────────────────
INSERT IGNORE INTO weight_labels
  (id, label, sort_order, is_active)
VALUES
  (1, '100 g', 1, 1),
  (2, '150 g', 2, 1),
  (3, '170 g', 3, 1),
  (4, '180 g', 4, 1),
  (5, '200 g', 5, 1),
  (6, '250 g', 6, 1),
  (7, '500 g', 7, 1);

-- ── Product Categories ───────────────────────────────────────────────────────
INSERT IGNORE INTO categories
  (id, slug, name, description, sort_order, is_active)
VALUES
  (1, 'chips', 'Banana Chips', 'Traditional, Kanthari, Sweet Ripened & Pepper Kerala Nendran chips.', 1, 1),
  (2, 'jars', 'Snack Jars', 'Reusable pantry jars packed with crispy sticks and seasonal jackfruit chips.', 2, 1),
  (3, 'sweets', 'Kerala Sweets', 'Jaggery maduraseva, pepper peanut candy, and roasted sesame balls.', 3, 1);

-- ── Store Settings ───────────────────────────────────────────────────────────
INSERT IGNORE INTO site_settings
  (setting_key, setting_value, setting_group, label)
VALUES
  ('cod_enabled', 'true', 'payments', 'Enable Cash on Delivery'),
  ('flat_shipping_inr', '49', 'shipping', 'Flat Shipping Charge (₹)'),
  ('free_shipping_threshold_inr', '499', 'shipping', 'Free Shipping Threshold (₹)'),
  ('low_stock_threshold', '15', 'inventory', 'Low Stock Alert Threshold'),
  ('razorpay_enabled', 'true', 'payments', 'Enable Razorpay Online Payments'),
  ('store_address', 'Chathannoor, Kollam, Kerala', 'general', 'Store Address'),
  ('store_name', 'Kerala Bites', 'general', 'Store Name'),
  ('support_email', 'hello@keralabites.in', 'general', 'Support Email'),
  ('support_phone', '+91 99957 99177', 'general', 'Support Phone');

-- ── Users (Admin & Customers) ────────────────────────────────────────────────
INSERT IGNORE INTO users
  (id, name, email, phone, password_hash, role)
VALUES
  (1, 'Kerala Bites Admin', 'admin@keralabites.in', NULL, 'b6027ba6c9fd79cc14cafec9c980c073:775aa00805102264095d46dd260ab7d31e026765f5fa6220a98d000a1a25d318f8d2dc961b7b046354a5d31ac4a613afed5707dfc17d71af972ff71d40b49a0b', 'admin');

-- ── Newsletter Subscribers ───────────────────────────────────────────────────
INSERT IGNORE INTO newsletter_subscribers
  (id, email)
VALUES
  (1, 'mrithulmridhu05@gmail.com');

