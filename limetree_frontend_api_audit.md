# LimeTree Frontend & Backend API Audit (Phase 1)

**Date:** 2026-12-28  
**Frontend Hosting:** Firebase Hosting (`limetree-e8dde` / `https://limetree-e8dde.web.app`, `firebase.json` serves `.`)  
**Target Backend:** `https://limetree-api.arjavatech.com` (OpenAPI v2.0.0, 79 paths)

---

## 1. Existing Project Structure

### Active Root Frontend (Served by Firebase Hosting `"public": "."`)
| File | Role | Scripts Loaded |
|---|---|---|
| [index.html](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/index.html) | Main multi-brand landing page, 3D showcase, homepage bestsellers, cart drawer, quick-view modal, checkout modal, invoice modal | `js/data.js`, `js/storage.js`, `js/animations.js` (`defer`), `js/store.js`, `assets/three.min.js`, `assets/GLTFLoader.js`, `assets/limetree-3d-showcase.js` |
| [riyaa-trends.html](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/riyaa-trends.html) | Riyaa Trends (Clothing & Fashion) catalog, category tabs, newsletter form, cart/checkout/invoice/quick-view modals | `js/data.js`, `js/storage.js`, `js/animations.js` (`defer`), `js/store.js` |
| [glow-home.html](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/glow-home.html) | Glow Home (Home Fragrance) catalog, category tabs, newsletter form, cart/checkout/invoice/quick-view modals | `js/data.js`, `js/storage.js`, `js/animations.js` (`defer`), `js/store.js` |
| [earkart.html](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/earkart.html) | Earkart (Fashion Jewellery) catalog, category tabs, newsletter form, cart/checkout/invoice/quick-view modals | `js/data.js`, `js/storage.js`, `js/animations.js` (`defer`), `js/store.js` |
| [orders.html](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/orders.html) | Customer Order History, search/status filters, tracking drawer, 7-day return request drawer, buy-again, delete order, invoice modal | `js/data.js`, `js/storage.js`, `js/animations.js` (`defer`), `js/store.js`, plus inline `<script>` controller |
| [admin.html](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/admin.html) | Executive Admin Dashboard (Overview, Products, Bulk CSV Upload, Inventory & LIFO Valuation, Orders, 7-Day Returns, Reports, Settings) | `js/data.js`, `js/storage.js`, `js/animations.js` (`defer`), `js/store.js`, `js/admin.js` |
| [404.html](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/404.html) | Static 404 fallback | Inline `<script>` |

### Core JavaScript Modules
- [js/data.js](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/js/data.js) (1,845 lines): Hardcoded `LIMETREE_BUSINESSES`, 18 `INITIAL_PRODUCTS` (6 per brand), `INITIAL_COUPONS`, `INITIAL_SETTINGS`, `INITIAL_INVENTORY_BATCHES`.
- [js/storage.js](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/js/storage.js) (718 lines): `LimetreeStorage` class managing all business state in `localStorage` (`limetree_products_v12`, `limetree_orders_v2`, `limetree_cart_v2`, `limetree_wishlist_v2`, `limetree_settings_v2`, `limetree_inventory_batches_v5`, `limetree_audit_logs_v2`, `limetree_returns_v2`), plus client-side LIFO inventory deduction and order/return creation.
- [js/store.js](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/js/store.js) (1,997 lines): `LimetreeStorefront` class handling catalog rendering, search, filters, quick-view modal, fabric loupe, cart drawer, hardcoded coupon validation (`INITIAL_COUPONS`), client-side GST/shipping calculation, simulated checkout (`setTimeout` + `"Razorpay Test Gateway (Signature Verified)"`), and printable GST invoices.
- [js/admin.js](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/js/admin.js) (1,139 lines): `LimetreeAdmin` class handling all 8 admin tabs against `LimetreeStorage` (`localStorage`), including CSV bulk import/export and LIFO reports.
- [js/animations.js](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/js/animations.js): UI animations and `sessionStorage` splash-screen flag (`limetree_site_opened`).

### Legacy / Merge-Artifact Files (Not Loaded by Root HTML)
- [package.json](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/package.json) & [server.js](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/server.js): Contain unresolved Git merge conflict markers (`<<<<<<< HEAD`, `=======`, `>>>>>>> origin/main`) from an older Node/Express/SQLite prototype.
- `public/`, `routes/`, `services/`, `db/`, `data/`: Legacy Express/SQLite prototype files; `firebase.json` serves `.` (root), not `public/`.

---

## 2. Existing API Calls, Firebase & Storage Audit

- **API Calls:** **Zero** `fetch()`, `XMLHttpRequest`, `localhost`, or `/api/` calls exist in any root HTML or `js/*.js` file.
- **Firebase:** Only Firebase Hosting configuration exists ([firebase.json](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/firebase.json), [.firebaserc](file:///c:/Users/Santhosh/OneDrive/Documents/Limetree/.firebaserc)). No Firebase Auth/Firestore SDKs are loaded.
- **LocalStorage / SessionStorage:**
  - Business data currently in `localStorage` that **must move to backend**: `limetree_products_v12`, `limetree_orders_v2`, `limetree_cart_v2`, `limetree_wishlist_v2`, `limetree_settings_v2`, `limetree_inventory_batches_v5`, `limetree_audit_logs_v2`, `limetree_returns_v2`.
  - Non-sensitive UI preferences to **preserve**: `limetree_site_opened` (`sessionStorage`), `limetree_brand_click` (`sessionStorage`), and optional guest UI state (e.g., last active admin tab).

---

## 3. Live Backend Verification (`https://limetree-api.arjavatech.com`)

| Check | Result | Observation |
|---|---|---|
| `GET /docs` | **200 OK** | Swagger UI loads; response includes `vary: Origin` |
| `GET /openapi.json` | **200 OK** | Valid OpenAPI 3.1.0 spec (`Limetree E-Commerce Backend API`, v2.0.0, 79 paths) |
| `GET /health` | **404 Not Found** | Returns **Nginx 404 HTML** (`nginx/1.24.0 (Ubuntu)`), not FastAPI JSON |
| `GET /health/db` | **404 Not Found** | Returns **Nginx 404 HTML** |
| `GET /` | **404 Not Found** | Returns **Nginx 404 HTML** |
| `GET /api/categories` | **404 Not Found** | Returns **Nginx 404 HTML** |
| `GET /api/products` | **404 Not Found** | Returns **Nginx 404 HTML** |
| `OPTIONS /api/auth/customer/request-otp` | **404 Not Found** | Returns **Nginx 404 HTML** without `Access-Control-Allow-Origin` |

### Critical Deployment / Infrastructure Blocker
1. **Nginx Reverse Proxy Misconfiguration:** Only `/docs` and `/openapi.json` are reaching FastAPI. All `/api/*`, `/health`, `/health/db`, and `/` routes return Nginx's default 404 HTML page.
2. **CORS Unverifiable on `/api/*`:** Because `/api/*` is intercepted by Nginx with 404, preflight `OPTIONS` and `Access-Control-Allow-Origin: https://limetree-e8dde.web.app` + `Access-Control-Allow-Credentials: true` cannot be verified yet.
3. **Monetary Units Confirmed:** OpenAPI schemas (`ProductOut`, `VariantOut`, `CartItemOut`, `OrderOut`, `Refund`) use `number` (decimal INR), **not** integer paise. No paise-to-rupees conversion is needed.

---

## 4. Proposed Integration Architecture (for Phase 2+)

1. **`js/config.js`:** Frozen `window.APP_CONFIG = Object.freeze({ API_BASE_URL: "https://limetree-api.arjavatech.com" })` loaded with `defer` before `js/api.js` on every HTML page.
2. **`js/api.js`:** Native `fetch()` client with:
   - `AbortController` timeouts & cancellation
   - `credentials: 'include'` for HttpOnly refresh-token cookies
   - In-memory access token storage (`Authorization: Bearer <token>`) — **no refresh tokens in `localStorage`**
   - Single-flight `POST /api/auth/refresh` queue on `401`
   - In-flight request deduplication / duplicate-submission guard for non-idempotent mutations (`POST`/`PATCH`/`DELETE`)
   - Multipart upload support (`POST /api/products/{product_id}/images`)
   - Normalized error object `{ status, code, message, details }`
3. **Auth & Role Gating:**
   - Customer OTP login modal (`request-otp` → `verify-otp`) for checkout, cart sync, wishlist, profile/addresses, orders, and returns.
   - Admin login gate on `admin.html` (`POST /api/auth/admin/login` + `GET /api/auth/admin/me` verification).
4. **DOM Safety:** Replace raw `innerHTML` interpolation of backend strings with `textContent` / safe DOM builders to prevent XSS.
