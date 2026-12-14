# Khushbooo — Premium Perfume Storefront + Admin Dashboard

A production-ready perfume e-commerce site built with **Next.js (App Router)**, **Tailwind CSS**, **Lucide-react**, and **Supabase (PostgreSQL, Auth & Cloud Storage)**.

The storefront follows the exact layout and black-and-gold theme of the RoyalScents landing-page template (hero, trust bar, product + fragrance notes, reviews, FAQ / gift / newsletter, WhatsApp order section, footer), branded as **Khushbooo** and powered by live admin data.

## Features

### Storefront (`/`)
- Template-exact sections and styling (Playfair Display + DM Sans, gold-on-black theme).
- Featured product, pricing, discount badge, volume and fragrance notes pulled live from Supabase.
- Brand name, hero copy, contact details and social links managed from the admin Content Manager.
- **Order via WhatsApp** (number from Content Manager) or **fill the on-site Cash on Delivery order form**.
- Order tracking page (`/track`) with tracking IDs.
- SEO: metadata, Open Graph, `robots.txt`, `sitemap.xml`, structured data.

### Admin (`/admin`)
- Login (Supabase Auth, with local demo fallback).
- Overview dashboard: orders, pending dispatches, revenue, low-stock alerts.
- Order Dispatch: status management, courier dispatch, printable packing slips.
- Inventory & Ledgers: product CRUD, image gallery, quick stock adjustments, stock movement ledger.
- Content Manager: brand, hero copy, contact/social links, delivery fees and free-delivery thresholds.

> No 3D / WebGL: the Three.js hero canvas, dynamic background studio, marquees and scrollytelling sections were removed.

## Getting started

```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and add your Supabase keys. Without keys the site runs on built-in fallback products/content (demo mode).

## Admin credentials (demo fallback)

- Email: `admin@khushbooo.com`
- Password: `KhushboooAdmin2026!`

## Production

```bash
npm run build
npm start
```

## Notes

- Replace the demo WhatsApp number in the Content Manager (`social_whatsapp`) before launch.
- The newsletter form is a front-end demo; connect it to an email service before launch.
- Update delivery, return and fragrance claims in the FAQ section to match your actual business.
