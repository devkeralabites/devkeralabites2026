# Deploying Kerala Bites on Hostinger (Next.js + MySQL + Razorpay)

## 1. Create MySQL Database in Hostinger hPanel
1. Open **Databases -> Management** in Hostinger hPanel and create a MySQL database and user.
2. Open **phpMyAdmin** for that database and import `database/schema.sql` (this creates `products`, `orders`, `order_items`, `newsletter_subscribers`, and `contact_messages` without any ORM/Prisma).
3. On first boot or via `GET /api/health`, `ensureCatalogSeeded()` also auto-seeds the 13 Kerala Bites products into `products` if the table is empty.

## 2. Configure Environment Variables
Copy `.env.example` to `.env` (or add these in Hostinger's Node.js App **Environment Variables** panel):

- `MYSQL_HOST`, `MYSQL_PORT`, `MYSQL_USER`, `MYSQL_PASSWORD`, `MYSQL_DATABASE` (or `DATABASE_URL`)
- `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `NEXT_PUBLIC_RAZORPAY_KEY_ID`
- `NEXT_PUBLIC_SITE_URL`

## 3. Build & Run Commands on Hostinger
- **Node.js Version:** `20.x` or `22.x`
- **Build Command:** `npm install && npm run build` (or `pnpm install && pnpm build`)
- **Start Command:** `npm run start` (or `pnpm start`)

## 4. Razorpay Integration Notes
- `POST /api/razorpay/order` calculates authoritative totals server-side from MySQL/catalog prices, inserts a `pending` order + line items, and creates a Razorpay order in paise (`total_inr * 100`).
- `POST /api/razorpay/verify` verifies the HMAC-SHA256 signature (`razorpay_order_id|razorpay_payment_id`) with `crypto.timingSafeEqual`, marks the order `paid` / `confirmed`, and decrements stock in a MySQL transaction.

