# LimeTree Missing APIs, Incompatible Structures & Blockers Report (Phase 1)

**Date:** 2026-12-28  
**Backend:** `https://limetree-api.arjavatech.com` (OpenAPI v2.0.0)

---

## 1. Critical Infrastructure & Security Blockers

1. **Nginx Routing Failure on Production Backend (`404 Not Found`):**
   - `GET /docs` and `GET /openapi.json` return `200 OK`.
   - `GET /`, `GET /health`, `GET /health/db`, `GET /api/categories`, `GET /api/products`, and `OPTIONS /api/auth/customer/request-otp` all return **Nginx `404 Not Found` HTML** (`nginx/1.24.0 (Ubuntu)`).
   - **Impact:** Live API calls and CORS preflight verification from `https://limetree-e8dde.web.app` are completely blocked until Nginx proxies `/`, `/health`, `/health/db`, and `/api/*` to the FastAPI upstream.
2. **External Service Dependencies Postponed:**
   - **SMTP / Email:** Customer login relies on `POST /api/auth/customer/request-otp` → `POST /api/auth/customer/verify-otp`. If SMTP is disabled/postponed on the backend, customers cannot receive OTPs unless an isolated test/dev OTP mechanism exists on the server.
   - **Payment Gateway:** `POST /api/payments/attempts` and `POST /api/payments/{id}/confirm` exist internally, but live Razorpay/gateway capture is postponed.
   - **Courier / Shipping:** `POST /api/shipments` and `/events` exist internally, but live Delhivery/BlueDart tracking is postponed.

---

## 2. Missing Backend Endpoints (Frontend Features Without Direct API)

| Frontend Feature | Current Frontend Behavior | Gap in Backend OpenAPI |
|---|---|---|
| **Public Coupon Validation** | `applyCoupon()` validates `LIMETREE10` / `FESTIVE20` against `INITIAL_COUPONS` in cart drawer | `GET /api/coupons` is `[AUTH]`-protected; there is no `POST /api/coupons/validate` endpoint for guests or pre-checkout preview. |
| **Server-side Product Sorting & Pagination** | `js/store.js` sorts (`newest`, `price-asc`, `price-desc`, `rating`) | `GET /api/products` only accepts `brand_id`, `category_id`, `search`, `active_only` — no `sort`, `page`, `limit`, or `offset`. |
| **Bulk CSV Product Import** | `admin.html` / `js/admin.js` parses CSV and bulk-inserts products | No `/api/products/bulk` endpoint; frontend must loop `POST /api/products` + `POST /api/variants` sequentially or in controlled batches. |
| **Admin Dashboard Summary KPIs** | `renderOverview()` shows revenue, orders, stock value, pending returns | No `/api/admin/dashboard` or `/api/reports/summary` endpoint; must aggregate from `/api/orders`, `/api/inventory/valuation`, `/api/returns`. |
| **Customer Password Reset / Registration** | Prompt mentions registration & password reset | Backend uses passwordless **OTP-only** auth for customers (`/api/auth/customer/request-otp` + `verify-otp`). Only admins have `POST /api/auth/admin/change-password`. |
| **Apparel 3-Piece Component Breakdown** | `rt-001` has `components` (`fullOutfit`, `top`, `bottom` front/side/back views) | `ProductOut` has `images[]` and `VariantOut.attributes` (object), no dedicated `components` schema. |

---

## 3. Incompatible Data Structures

1. **IDs & Slugs:**
   - Frontend uses string IDs (`"rt-001"`, `"riyaa-trends"`). Backend uses integer IDs (`product_id: integer`, `brand_id: integer`, `category_id: integer`, `variant_id: integer`).
2. **Wishlist Granularity:**
   - Frontend toggles wishlist by `productId`. Backend `POST /api/wishlist/items` requires `variant_id: integer` (`WishlistVariantIn`).
3. **Cart & Guest Checkout:**
   - Frontend allows guest cart and guest checkout without login. Backend `/api/cart/*` and `POST /api/orders` require `HTTPBearer` authentication.
4. **Repo Merge Conflicts:**
   - [package.json](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/package.json) and [server.js](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/server.js) contain unresolved Git conflict markers (unrelated to Firebase static hosting, but should be noted).
