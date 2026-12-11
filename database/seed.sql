-- Kerala Bites Seed Data (keralabitesdb)
-- Upload real product & banner images via Admin (Cloudinary); missing images display a No Image dummy poster.

USE keralabitesdb;

INSERT IGNORE INTO products
  (id, slug, name, subtitle, description, category, spice_level, weight_label, price_inr, compare_at_inr, badge, accent, image, stock, is_featured, ingredients)
VALUES
  (1, 'banana-chips-traditional-style', 'Banana Chips', 'Traditional Style · 150 g',
   'Thinly sliced raw Kerala Nendran bananas kettle-cooked in pure coconut oil and lightly dusted with sea salt and turmeric. Crisp, golden, and unmistakably nostalgic.',
   'chips', 'mild', '150 g', 110, 130, 'KB Choice', '#b4cd72', 'banana-traditional', 84, 1,
   'Kerala Nendran Bananas, Pure Coconut Oil, Turmeric, Sea Salt.'),

  (2, 'banana-chips-green-kanthari', 'Banana Chips', 'Green Kanthari · 150 g',
   'Golden Nendran banana chips tossed with crushed bird''s eye green kanthari chillies, curry leaves, and garlic. A sharp, vibrant Kerala heat that sneaks up cleanly.',
   'chips', 'fiery', '150 g', 99, 115, 'Fiery Heat', '#98b54f', 'banana-kanthari', 62, 1,
   'Nendran Bananas, Coconut Oil, Green Kanthari Chilli, Curry Leaves, Sea Salt.'),

  (3, 'banana-chips-sweet-ripened', 'Banana Chips', 'Sweet Ripened · 150 g',
   'Naturally sweet, sun-ripened Nendran bananas sliced thick and fried crisp for caramelized edges and mellow tropical richness—no refined sugar needed.',
   'chips', 'sweet', '150 g', 110, NULL, NULL, '#efd06c', 'banana-sweet', 54, 1,
   'Ripened Nendran Bananas, Pure Coconut Oil.'),

  (4, 'banana-chips-french-salt-pepper', 'Banana Chips', 'French Salt & Pepper · 150 g',
   'Our crunchiest Nendran batch seasoned with flaky sea salt and freshly cracked Malabar black pepper. Balanced, aromatic, and built for chai-time bowls.',
   'chips', 'medium', '150 g', 99, NULL, NULL, '#a9cfca', 'banana-pepper', 71, 1,
   'Nendran Bananas, Coconut Oil, Cracked Malabar Black Pepper, Sea Salt.'),

  (5, 'kerala-maduraseva-traditional', 'Kerala Maduraseva', 'Traditional Style · 170 g',
   'Crunchy golden sev strands coated in warm palm jaggery, cardamom, and dry ginger. Sweet, spiced, and impossible to stop after one handful.',
   'sweets', 'sweet', '170 g', 65, NULL, 'Classic Sweet', '#d9a9bf', 'maduraseva', 95, 1,
   'Gram Flour, Rice Flour, Palm Jaggery, Cardamom, Dry Ginger, Coconut Oil.'),

  (6, 'pepper-peanut-candy', 'Pepper Peanut Candy', 'Peanuts, jaggery & black pepper · 150 g',
   'Roasted crunchy peanuts bound in dark Kerala jaggery and finished with a crack of black pepper for a bold sweet-heat snap.',
   'sweets', 'medium', '150 g', 85, NULL, NULL, '#ddbd92', 'peanut-candy', 48, 1,
   'Roasted Peanuts, Cane & Palm Jaggery, Malabar Black Pepper.'),

  (7, 'sweet-potato-kandhari-stick', 'Sweet Potato Kandhari Stick', 'Sweet potato with Kandhari chilli · 180 g',
   'Crisp hand-cut sweet potato sticks glazed with fiery green kanthari spice in a reusable pantry jar.',
   'jars', 'fiery', '180 g', 120, NULL, 'Jar Pack', '#e1dccf', 'sweet-potato-kandhari-stick', 40, 0,
   'Sweet Potato, Coconut Oil, Kanthari Chilli, Curry Leaves, Rock Salt.'),

  (8, 'chilli-potato-stick', 'Chilli Potato Stick', 'Potato sticks with chilli · 180 g',
   'Matchstick potato crunch tossed in Kashmiri red chilli, roasted cumin, and sea salt. A crowd-favourite jar that disappears first.',
   'jars', 'medium', '180 g', 115, NULL, 'Bestseller', '#f4e5c7', 'chilli-potato-stick', 56, 0,
   'Potatoes, Cold-Pressed Oil, Red Chilli, Cumin, Sea Salt.'),

  (9, 'black-sesame-balls', 'Black Sesame Balls', 'Black sesame and jaggery · 200 g',
   'Slow-roasted black sesame seeds hand-rolled with rich molten jaggery and a pinch of dry ginger—traditional Ellunda crafted in small batches.',
   'sweets', 'sweet', '200 g', 130, NULL, NULL, '#eadcc6', 'black-sesame-balls', 44, 0,
   'Black Sesame Seeds, Unrefined Jaggery, Cardamom, Dry Ginger.'),

  (10, 'white-sesame-balls', 'White Sesame Balls', 'Traditional white sesame sweets · 200 g',
   'Nutty toasted white sesame spheres sweetened with golden jaggery for a delicate, crisp bite after meals or with evening tea.',
   'sweets', 'sweet', '200 g', 130, NULL, NULL, '#eadcc6', 'white-sesame-balls', 38, 0,
   'White Sesame Seeds, Golden Jaggery, Green Cardamom.'),

  (11, 'jackfruit-chips', 'Jackfruit Chips', 'Crisp jackfruit slices · 150 g',
   'Seasonal Kerala Chakka Varatti chips—hand-shredded raw jackfruit pods fried in pure coconut oil with just a pinch of sea salt.',
   'jars', 'mild', '150 g', 145, NULL, 'Seasonal', '#f4e5c7', 'jackfruit-chips', 32, 0,
   'Raw Kerala Jackfruit, Pure Coconut Oil, Sea Salt.'),

  (12, 'potato-pudina-stick', 'Potato Pudina Stick', 'Mint-flavoured potato sticks · 180 g',
   'Feather-light potato sticks coated in garden mint, tang, and gentle black salt for a bright, cooling crunch.',
   'jars', 'mild', '180 g', 110, NULL, NULL, '#e1dccf', 'potato-pudina-stick', 49, 0,
   'Potatoes, Cold-Pressed Oil, Dried Mint (Pudina), Amchur, Black Salt.'),

  (13, 'sweet-potato-stick', 'Sweet Potato Stick', 'Crisp sweet potato sticks · 180 g',
   'Naturally sweet crimson sweet potato crisps cut into thin batons and lightly salted to let the earthy sweetness shine.',
   'jars', 'mild', '180 g', 115, NULL, NULL, '#e1dccf', 'sweet-potato-stick', 51, 0,
   'Sweet Potato, Pure Coconut Oil, Sea Salt.');

-- ── Storefront Content, Banners, Logos, Principles & FAQs ───────────────────
INSERT IGNORE INTO site_content
  (section, content_key, title, subtitle, body, image, cta_label, cta_href, sort_order, is_active)
VALUES
  -- Brand & Logos
  ('brand', 'brand_identity', 'Kerala Bites', 'The Friends'' Food Company · Kerala, India',
   'Chathannoor, Kollam, Kerala · Razorpay Secured', '/logo/logo.webp', '+91 99957 99177', 'tel:+919995799177', 1, 1),
  ('brand', 'footer_logo', 'Kerala Bites Footer Logo', 'The Friends'' Food Company',
   NULL, '/logo/Kerala%20Bites%20Friends%E2%80%99%20Food%20Logo.png', NULL, '/', 2, 1),

  -- Announcement Bar
  ('announcement', 'announcement_bar', 'Mom''s recipe. Loved worldwide.',
   'The Friends'' Food Company · Kerala, India', NULL, NULL, NULL, NULL, 1, 1),

  -- Homepage Hero Banner
  ('hero', 'home_hero', 'Pure crunch, the Kerala way.', 'The Friends'' Food Company',
   'From golden banana chips to traditional maduraseva, discover Kerala favourites made for passing around—or keeping all to yourself.',
   'banana-hero', 'Shop all snacks', '/shop', 1, 1),

  -- Marquee Banner Items
  ('marquee', 'marquee_01', 'Ridiculously crunchy', NULL, NULL, NULL, NULL, NULL, 1, 1),
  ('marquee', 'marquee_02', 'Real ingredients', NULL, NULL, NULL, NULL, NULL, 2, 1),
  ('marquee', 'marquee_03', 'Big bold flavors', NULL, NULL, NULL, NULL, NULL, 3, 1),
  ('marquee', 'marquee_04', 'Good vibes only', NULL, NULL, NULL, NULL, NULL, 4, 1),

  -- Homepage Story Section
  ('story', 'home_story', 'We take snacks seriously. Ourselves? Not so much.', 'A better kind of crunch',
   'Kerala Bites brings familiar Kerala recipes to the snack shelf. Find traditional banana chips, fiery green kanthari, and sweet favourites like maduraseva and pepper peanut candy.',
   'banana-story', 'Read our story', '/story', 1, 1),

  -- Homepage Crowd Pleaser Banner
  ('banner', 'crowd_pleaser', 'Can''t pick one? Don''t.', 'The crowd pleaser',
   'Start with the original, try the heat of green kanthari, or go for sweet ripened banana chips.',
   'chilli-potato-stick', 'Explore the flavours', '/shop', 1, 1),

  -- Homepage Newsletter Section
  ('newsletter', 'home_newsletter', 'Get the good stuff.', 'Join the snack pack',
   'Fresh drops, hot deals, and crunchy news. No spam—unless it''s a new flavor.',
   NULL, 'Join newsletter', '/api/newsletter', 1, 1),

  -- Story Page Hero
  ('story_page', 'story_hero', 'Mom''s recipe. Loved worldwide.', 'The Friends'' Food Company · Kerala, India',
   'Kerala Bites started in Chathannoor, Kollam with a simple obsession: bottle the unmistakable crunch of home-kitchen Nendran banana chips, fiery kanthari, and warm jaggery sweets without cutting corners.',
   'banana-story', 'Shop all snacks', '/shop', 1, 1),

  -- Story Principles (Why Crunch)
  ('principles', 'principle_01', 'Traditional Kerala recipes', '01',
   'Every batch starts with hand-selected Nendran bananas, palm jaggery, and freshly ground spices sourced from trusted farms around Kollam.',
   NULL, NULL, NULL, 1, 1),
  ('principles', 'principle_02', 'No weird stuff', '02',
   'Pure coconut oil, sea salt, turmeric, and real chillies—zero artificial colours, zero synthetic flavour dust, and zero preservatives.',
   NULL, NULL, NULL, 2, 1),
  ('principles', 'principle_03', 'Maximum crunch', '03',
   'Small-batch frying and immediate nitrogen-sealed packing lock in crispness from our Chathannoor kitchen straight to your doorstep.',
   NULL, NULL, NULL, 3, 1),

  -- Snack Shelf FAQs
  ('faq', 'faq_01', 'What oil do you fry your banana chips in?', NULL,
   'Our traditional Kerala banana chips, kanthari chips, and jackfruit chips are cooked in 100% pure coconut oil for authentic aroma and snap.',
   NULL, NULL, NULL, 1, 1),
  ('faq', 'faq_02', 'How long do snacks stay crunchy after delivery?', NULL,
   'Unopened packs stay fresh and crisp for 60–90 days. Once opened, store them in an airtight jar (or enjoy our resealable jar collection).',
   NULL, NULL, NULL, 2, 1),
  ('faq', 'faq_03', 'Do you ship outside Kerala?', NULL,
   'Yes! We dispatch pan-India from Chathannoor, Kollam within 24 hours of order confirmation. Orders ₹499 and above ship free.',
   NULL, NULL, NULL, 3, 1),
  ('faq', 'faq_04', 'Which payment methods are supported?', NULL,
   'We accept UPI (GPay, PhonePe, Paytm), Credit/Debit cards, and NetBanking through Razorpay, plus Cash on Delivery across serviceable PIN codes.',
   NULL, NULL, NULL, 4, 1);

-- ── Product Categories ───────────────────────────────────────────────────────
INSERT IGNORE INTO categories (slug, name, description, sort_order, is_active)
VALUES
  ('chips', 'Banana Chips', 'Traditional, Kanthari, Sweet Ripened & Pepper Kerala Nendran chips.', 1, 1),
  ('jars', 'Snack Jars', 'Reusable pantry jars packed with crispy sticks and seasonal jackfruit chips.', 2, 1),
  ('sweets', 'Kerala Sweets', 'Jaggery maduraseva, pepper peanut candy, and roasted sesame balls.', 3, 1);

-- ── Store Settings ───────────────────────────────────────────────────────────
INSERT IGNORE INTO site_settings (setting_key, setting_value, setting_group, label)
VALUES
  ('store_name', 'Kerala Bites', 'general', 'Store Name'),
  ('support_phone', '+91 99957 99177', 'general', 'Support Phone'),
  ('support_email', 'hello@keralabites.in', 'general', 'Support Email'),
  ('store_address', 'Chathannoor, Kollam, Kerala', 'general', 'Store Address'),
  ('free_shipping_threshold_inr', '499', 'shipping', 'Free Shipping Threshold (₹)'),
  ('flat_shipping_inr', '49', 'shipping', 'Flat Shipping Charge (₹)'),
  ('low_stock_threshold', '15', 'inventory', 'Low Stock Alert Threshold'),
  ('cod_enabled', 'true', 'payments', 'Enable Cash on Delivery'),
  ('razorpay_enabled', 'true', 'payments', 'Enable Razorpay Online Payments');

