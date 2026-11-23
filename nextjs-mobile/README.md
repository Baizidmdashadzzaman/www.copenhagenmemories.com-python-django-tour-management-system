# Copenhagen Memories — Mobile App (Next.js PWA)

A dedicated, lightning-fast mobile application and PWA for **Copenhagen Memories**, optimized exclusively for mobile browsers and installable as a native app on iOS and Android.

---

## 🚀 Key Highlights & Architectural Features

### 1. YouTube-Style Preloaded Layout & Instant App Shell
- **Zero-Blank-Screen Startup**: Even under 3G throttling, slow server responses, or severed internet connection, the layout shell (Top Header, Status Bar, Bottom Tab Navigation Bar, and YouTube-style Shimmer Skeletons) renders **instantly**.
- **Offline First**: All previously fetched data (tours, bikes, souvenirs, cart, customer vouchers) is saved into local cache. The app uses a **Stale-While-Revalidate** strategy — loading instantaneously from cache and refreshing seamlessly in the background when connectivity returns.

### 2. Full PWA (Progressive Web App) Support
- **Installable**: Full Web App Manifest (`manifest.json`) with app icons, theme color (`#CF3425`), standalone portrait orientation, and shortcuts.
- **Service Worker (`public/sw.js`)**:
  - Automatically pre-caches critical app routes (`/`, `/tours`, `/bikes`, `/souvenirs`, `/account`).
  - Cache-first strategy for static assets, Next.js bundles, SVGs, and images.
  - Stale-while-revalidate for `/api/` endpoints.
  - Seamless offline fallback screen (`/offline`).
  - Custom mobile install banner prompt component (`ServiceWorkerRegister.tsx`).

### 3. Native App UX & Interactive Modals (Bottom Sheets)
- **Bottom Navigation Tab Bar**: 5 native app tabs (`Explore`, `Tours`, `Bikes`, `Shop`, `Account`) with haptic touch scale animations and active indicators.
- **Interactive Bottom Sheet Modals**:
  - **Tour Booking Sheet**: Date selector, time slots, guest counter, coupon validator (`WELCOME10`), real-time price calculation, instant voucher reservation.
  - **Bike Rental Sheet**: Model selector, rental duration (1-7 days), accessories checklist (helmets, locks), pickup hub selector.
  - **Mobile Bag / Cart Drawer**: Slide-up drawer, +/- quantity adjustment, store pickup vs hotel delivery switcher, express checkout.
  - **Quick Search & Filter Drawer**: Instant live category filter and search.
  - **AI Tour Guide Assistant**: Floating smart conversational drawer matching the Django `/api/ai-chat/` endpoint.
  - **Customer Auth Modal**: 1-tap customer sign in and registration.

### 4. Brand Color Scheme & Design System
- **Primary Color**: `#CF3425` (Copenhagen Memories Red)
- **Secondary Accent**: `#98AA30` (Danish Moss / Olive Green)
- **Dark Neutral**: `#0F172A` / `#1E293B`
- **Surface**: `#F8FAFC`
- **Safe Area Insets**: Notch and dynamic island safe area padding (`pt-safe`, `pb-safe`).

---

## 🛠️ Project Structure

```text
nextjs-mobile/
├── public/
│   ├── manifest.json       # PWA manifest
│   ├── sw.js               # Service worker for offline caching & app shell
│   └── icons/              # App icons (SVG, 192x192, 512x512)
├── src/
│   ├── app/
│   │   ├── globals.css     # Mobile-first Tailwind styles, safe areas
│   │   ├── layout.tsx      # Root PWA layout with viewports and providers
│   │   ├── page.tsx        # Mobile Home page
│   │   ├── tours/          # Tours list & detail pages ([slug])
│   │   ├── bikes/          # Bike rental fleet page
│   │   ├── souvenirs/      # Souvenir shop page
│   │   ├── account/        # Customer vouchers, orders & wishlist
│   │   └── offline/        # Dedicated offline fallback page
│   ├── components/
│   │   ├── AppShell.tsx            # Mobile wrapper & Bottom Tab Bar
│   │   ├── YouTubeSkeleton.tsx     # YouTube-style shimmer loaders
│   │   ├── ServiceWorkerRegister.tsx# PWA service worker registration & install banner
│   │   └── modals/                 # Fast bottom sheets (Booking, Bike, Cart, Search, AI, Auth)
│   ├── lib/
│   │   ├── api.ts          # API client with offline cache layer
│   │   ├── mock-data.ts    # Standalone mock data matching Copenhagen Tours
│   │   ├── cart-context.tsx# Mobile shopping bag state & persistence
│   │   └── auth-context.tsx# Customer authentication state
│   └── types/              # TypeScript definitions for all domain entities
├── next.config.mjs         # API rewrites & image optimization
├── tailwind.config.js      # Custom theme colors and animations
└── package.json
```

---

## 🏃 Getting Started

### 1. Development Mode
Run the development server on port 3000:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) on your mobile device or desktop browser with Mobile Device Mode enabled (F12 -> Toggle Device Emulation).

### 2. Building for Production
```bash
npm run build
npm run start
```

### 3. Connecting to the Django Backend
By default, `next.config.mjs` proxies `/api/:path*` requests to `http://127.0.0.1:8000/api/:path*`.
You can customize the backend URL in an `.env.local` file:
```env
BACKEND_API_URL=http://127.0.0.1:8000
NEXT_PUBLIC_API_URL=/api
```
If the Django server is offline or not running, the mobile app automatically falls back to pre-cached data and rich Copenhagen Memories models with zero interruptions.
