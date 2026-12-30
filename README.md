# LIMETREE — React + Vite Website

Exact UI & functionality migration of the LIMETREE multi-business e-commerce website (**Riyaa Trends**, **Glow Home**, **Earkart**) to **React 18 + Vite 6 + React Router 6**.

## Project Structure

- `src/pages/` — All 6 routes (`HomePage`, `RiyaaTrendsPage`, `GlowHomePage`, `EarkartPage`, `OrdersPage`, `AdminPage`)
- `src/components/` — Shared layout shell (`SiteHeader`, `MobileBrandPills`, `BotanicalBackground`, `SiteFooter`, `FloatingHelpline`, `CartDrawer`, `GlobalModals`, `StorefrontLayout`)
- `src/services/` — API-ready client layer (`apiClient.js`, `catalogService.js`, `orderService.js`)
- `src/config/env.js` — Environment flags (`VITE_USE_MOCK_API`, `VITE_API_BASE_URL`)
- `src/styles/orders.css` — Orders page styles extracted verbatim from the original `orders.html`
- `public/style.css` & `public/admin.css` — Original stylesheets kept verbatim for pixel-identical desktop and mobile UI
- `public/assets/`, `public/images/`, `public/js/` — Media, Three.js 3D showcase, and client catalog/cart/GST/LIFO/admin engines

## Run Locally

```powershell
npm install
npm run dev
```

App runs at `http://localhost:5173`.

## Production Build

```powershell
npm run build
npm run preview
```

## Connecting Backend REST APIs Later

1. Copy `.env.example` to `.env`.
2. Set:
   ```env
   VITE_USE_MOCK_API=false
   VITE_API_BASE_URL=https://your-api-domain/api
   ```
3. Extend `src/services/catalogService.js` and `src/services/orderService.js` as your backend endpoints go live.
