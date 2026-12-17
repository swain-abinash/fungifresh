# ShroomBari Agro Pvt. Ltd. — Farm-to-Table Full-Stack Platform

> **"Freshness for a Healthier Tomorrow."**  
> Built for **ShroomBari Agro Pvt. Ltd.** covering organic mushroom cultivation, sustainable freshwater fish farming (feature-flagged), WhatsApp-first ordering, and an extensible architecture ready for future organic agriculture and food lines.

---

## Tech Stack

- **Framework:** Next.js 15+ (App Router, TypeScript, Server & Client Components)
- **Styling & Motion:** Tailwind CSS v4, custom shadcn/ui primitives, Lucide React, Framer Motion
- **Database & ORM:** **MariaDB 11.6+** + **Prisma ORM** (`mysql` provider)
- **Authentication:** **Auth.js v5** (`next-auth@beta`) with JWT sessions and `ADMIN`/`STAFF` role-based access control
- **Validation & Forms:** Zod + React Hook Form + centralized API error handling & rate limiting
- **Charts & Media:** Recharts (7-day analytics) + Cloudinary image uploads (with zero-cost local `/public/uploads` fallback)

---

## Zero-Cost / Free-Tier Deployment Architecture

Designed to launch at **$0/month** and scale seamlessly when revenue grows:

1. **App Hosting:** Vercel Hobby Tier (free Next.js hosting + SSL + CI/CD)
2. **MariaDB / MySQL Database:**
   - Local dev: MariaDB 11.6 (`127.0.0.1:3307` or `3306`)
   - Free production cloud options: **Aiven Free MySQL/MariaDB**, **TiDB Serverless** (MySQL-compatible), or a low-cost MariaDB VPS
3. **Images:** **Cloudinary Free Tier** (25 GB storage/bandwidth/mo) or built-in local assets under `public/images`
4. **WhatsApp Ordering:** Native `https://wa.me/<number>?text=...` deep links with DB-persisted enquiry tracking (zero WhatsApp Business API fees)

---

## Local Setup & Database Migrations

### 1. Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Configure `DATABASE_URL` for your MariaDB instance:

```env
DATABASE_URL="mysql://root:yourpassword@127.0.0.1:3306/fungifresh"
AUTH_SECRET="replace-with-32-char-random-secret"
AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_SITE_URL="http://localhost:3000"
NEXT_PUBLIC_WHATSAPP_NUMBER="918260786910"
NEXT_PUBLIC_ENABLE_FISHERIES="false"
```

*(Optional for cloud image uploads)*:

```env
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""
```

### 2. Install Dependencies & Run Migrations

```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
```

### 3. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the storefront and [http://localhost:3000/admin](http://localhost:3000/admin) for the Admin Dashboard.

### Seeded Admin Credentials

- **Admin:** `admin@shroombari.com` / `Admin@12345`
- **Staff:** `staff@shroombari.com` / `Staff@12345`

---

## Production Deployment (Vercel + Cloud MariaDB)

1. Push repository to GitHub and import into **Vercel**.
2. Set all environment variables (`DATABASE_URL`, `AUTH_SECRET`, `AUTH_URL`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_WHATSAPP_NUMBER`, and optional Cloudinary keys).
3. Run production database migrations against your production MariaDB URL:
   ```bash
   npx prisma migrate deploy
   npm run db:seed
   ```
4. Deploy (`npm run build`).
