# Mana Mobile Hub - PRD

## Original Problem Statement
Create a complete production-ready responsive web application for a local mobile accessories and mobile repair shop called "Mana Mobile Hub". Premium, mobile-first design, WhatsApp integration with phone 7671843340, business hours 9 AM - 9 PM, custom orders, repair quotes, gallery, reviews, admin panel.

## Architecture
- **Frontend**: React 19 + React Router 7 + Tailwind CSS + Shadcn UI + next-themes (dark mode) + lucide-react
- **Backend**: FastAPI + Motor (MongoDB async)
- **Database**: MongoDB (collections: products, offers, reviews, gallery)
- **Auth**: Simple env-based admin auth with Bearer token

## User Personas
1. **Local Customer**: Wants quick info, prices, WhatsApp inquiry — must convert via mobile in <30s
2. **Repair Seeker**: Submits repair form → auto WhatsApp message with details
3. **Shop Owner (Admin)**: Manages catalog, offers, gallery, reviews

## Core Requirements (✅ all implemented Feb 2026)
- Premium mobile-first design with brand red (#E53935), dark ink, yellow accent
- Sticky responsive navigation + dark-mode toggle
- Hero with Call / WhatsApp / Get Directions CTAs
- Why Choose Us cards
- 12 product categories with images & WhatsApp inquiry
- Searchable, filterable product catalog with quick-view & share
- Repair quote form → builds & opens WhatsApp message
- Custom skin & cover order forms → WhatsApp
- Sell Old Mobile form → WhatsApp
- Offers page (admin editable)
- Gallery with lightbox
- Reviews (public submit, admin moderate)
- Contact + Google Maps embed (placeholder URL — editable in `src/lib/shop.js`)
- Floating action buttons (WhatsApp + Call + Repair Quote)
- Admin dashboard with 4 tabs (Products / Offers / Gallery / Reviews) - full CRUD
- SEO: meta tags, OG, Twitter, JSON-LD LocalBusiness, robots.txt, sitemap.xml

## Implemented Endpoints (`/api`)
- `GET /products?category=&search=`, `POST/PUT/DELETE /products/{id}` (write requires admin)
- `GET /offers`, `POST/PUT/DELETE /offers/{id}` (write requires admin)
- `GET /reviews`, `POST /reviews` (public), `DELETE /reviews/{id}` (admin)
- `GET /gallery`, `POST/DELETE /gallery/{id}` (admin)
- `POST /admin/login`, `GET /admin/verify`

## Admin Credentials
- URL: `/admin`
- Username: `admin`
- Password: `admin123`
- (Both configurable via backend/.env)

## Maps URL
Replace placeholder Google Maps embed URL in `/app/frontend/src/lib/shop.js` (`SHOP.mapsEmbed`) when ready.

## Backlog / Next Phase
- **P1**: Image upload to object storage (instead of pasting URL) — needs object storage integration
- **P1**: Real Google Maps embed URL from user
- **P2**: PWA manifest + service worker for offline support
- **P2**: WhatsApp Business API for automated messages (currently uses wa.me deep link)
- **P2**: Reviews moderation queue (auto-publish vs approval flow)
- **P2**: Stock count tracking per product
- **P3**: Customer order history / loyalty discount codes

## Test Coverage
- Backend pytest: 14/14 ✅ (`/app/backend/tests/test_backend.py`)
- Frontend: home, products, repair, custom orders, offers, gallery, reviews, contact, admin all verified ✅
