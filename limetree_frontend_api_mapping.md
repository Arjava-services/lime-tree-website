# LimeTree Frontend-to-Backend API Mapping (Phase 1)

**Backend OpenAPI Spec:** `Limetree E-Commerce Backend API` v2.0.0 (`https://limetree-api.arjavatech.com/openapi.json`)  
**Total Backend Endpoints:** 79 paths

---

## 1. Authentication & Sessions

| Frontend Feature | Page(s) | Backend Endpoint | Auth | Notes |
|---|---|---|---|---|
| Customer OTP Request | Storefront / Checkout / Orders | `POST /api/auth/customer/request-otp` | Public | Body: `{ email }`. **Blocked if SMTP/email is postponed.** |
| Customer OTP Verify | Storefront / Checkout / Orders | `POST /api/auth/customer/verify-otp` | Public | Body: `{ email, otp }` → `TokenResponse` + HttpOnly refresh cookie |
| Admin Login | `admin.html` | `POST /api/auth/admin/login` | Public | Body: `{ email, password }` → `TokenResponse` |
| Current Customer Profile | Storefront / Orders | `GET /api/auth/customer/me`, `PATCH /api/auth/customer/me` | Bearer | Returns/updates `CustomerOut` |
| Current Admin Profile | `admin.html` | `GET /api/auth/admin/me` | Bearer | Role guard on `admin.html` |
| Admin Change Password | `admin.html` | `POST /api/auth/admin/change-password` | Bearer | Admin settings |
| Token Refresh | `js/api.js` | `POST /api/auth/refresh` | Cookie/Token | Single-flight refresh with `credentials: 'include'` |
| Logout / Logout All | Storefront / Admin | `POST /api/auth/logout`, `POST /api/auth/logout-all` | Bearer | Clears session & access token |
| Active Sessions | Profile / Admin | `GET /api/auth/sessions`, `DELETE /api/auth/sessions/{session_id}` | Bearer | Session management |

---

## 2. Brands, Categories & Product Catalogue

| Frontend Feature | Page(s) | Backend Endpoint | Auth | Notes |
|---|---|---|---|---|
| Brands list (`LIMETREE_BUSINESSES`) | All storefront pages | `GET /api/brands?active_only=true` | Public | Replaces hardcoded `LIMETREE_BUSINESSES` |
| Categories per brand | `riyaa-trends.html`, `glow-home.html`, `earkart.html` | `GET /api/categories?brand_id=...` | Public | Replaces hardcoded category tabs/filters |
| Product listing & search | `index.html`, brand pages | `GET /api/products?brand_id=&category_id=&search=&active_only=true` | Public | **No server `sort` or `limit`/`offset` params**; sorting/pagination must be client-side |
| Product detail / Quick View | All storefront pages | `GET /api/products/{product_id}` | Public | Returns `ProductOut` with `variants[]` & `images[]` |
| Variant details & stock | Quick View modal | `GET /api/variants?product_id=...`, `GET /api/variants/{variant_id}` | Public | Stock is `VariantOut.stock` |
| Product images | Quick View gallery | `GET /api/products/{product_id}/images` | Public | Replaces static `prod.images` |
| Product reviews (display) | Quick View modal | `GET /api/reviews?product_id=...` | Public | Supported by backend |

---

## 3. Customer Features (Cart, Wishlist, Checkout, Orders, Returns)

| Frontend Feature | Page(s) | Backend Endpoint | Auth | Notes |
|---|---|---|---|---|
| Shopping Cart | Cart drawer (all pages) | `GET /api/cart`, `POST /api/cart/items`, `PATCH /api/cart/items/{cart_item_id}`, `DELETE /api/cart/items/{cart_item_id}`, `DELETE /api/cart` | Bearer | **Requires authenticated customer** (guest cart cannot sync to `/api/cart` without login) |
| Wishlist | Header & product cards | `GET /api/wishlist`, `POST /api/wishlist/items`, `DELETE /api/wishlist/items/{wishlist_item_id}` | Bearer | Backend uses `variant_id`; frontend currently toggles by `productId` |
| Customer Addresses | Checkout modal | `GET /api/customers/{customer_id}/addresses`, `POST ...`, `PATCH ...`, `DELETE ...` | Bearer | Replaces manual-only address entry |
| Coupon Validation | Cart drawer (`applyCoupon`) | `GET /api/coupons?active_only=true` | **AUTH** | **Incompatible:** `GET /api/coupons` requires auth; no public `/api/coupons/validate` endpoint |
| Order Creation (Checkout) | Checkout modal | `POST /api/orders` | Bearer | Backend calculates `subtotal`, `discount_amount`, `tax_amount`, `shipping_amount`, `total_amount` |
| Order History & Detail | `orders.html` | `GET /api/orders`, `GET /api/orders/{order_id}`, `GET /api/orders/{order_id}/history` | Bearer | Replaces `limetree_orders_v2` |
| Order Cancellation / Delete | `orders.html` | `PATCH /api/orders/{order_id}/status`, `DELETE /api/orders/{order_id}` | Bearer | Verify customer permission on status/delete |
| Printable GST Invoice | `orders.html`, checkout | `OrderOut.invoice` | Bearer | Embedded in `OrderOut` |
| 7-Day Return Request | `orders.html` | `POST /api/returns`, `GET /api/returns?order_id=...` | Bearer | Replaces `limetree_returns_v2` |
| Notifications | Header / Customer | `GET /api/notifications`, `GET /api/notifications/unread-count`, `PATCH .../{id}/read`, `POST .../read-all` | Bearer | Available in backend; no UI bell yet |
| Newsletter Subscribe | Brand pages (`#newsletterForm`) | `POST /api/newsletter/subscribe` | Public | Currently not wired in `js/store.js` |

---

## 4. Admin Dashboard (`admin.html` & `js/admin.js`)

| Admin Tab / Feature | Backend Endpoint(s) | Auth | Notes |
|---|---|---|---|
| Overview KPIs | `GET /api/orders`, `GET /api/products`, `GET /api/inventory/valuation`, `GET /api/returns` | Bearer (Admin) | Computed from live endpoints (no dedicated `/api/admin/stats` endpoint) |
| Products CRUD | `POST /api/products`, `PATCH /api/products/{id}`, `DELETE /api/products/{id}` | Bearer (Admin) | Plus `/api/variants` CRUD & `/api/products/{id}/images` (multipart) |
| Bulk CSV Upload | `POST /api/products` + `POST /api/variants` (loop) | Bearer (Admin) | **No bulk CSV endpoint** in backend |
| Inventory & LIFO Valuation | `GET /api/inventory/batches`, `POST /api/inventory/batches`, `PATCH /api/inventory/batches/{id}`, `GET /api/inventory/movements`, `GET /api/inventory/valuation` | Bearer (Admin) | Direct match |
| Orders & Fulfillment | `GET /api/orders`, `PATCH /api/orders/{id}/status`, `GET /api/shipments`, `POST /api/shipments`, `POST /api/shipments/{id}/events` | Bearer (Admin) | Courier external API postponed; internal records supported |
| 7-Day Returns & Refunds | `GET /api/returns`, `PATCH /api/returns/{id}/status`, `GET /api/refunds`, `POST /api/refunds`, `PATCH /api/refunds/{id}` | Bearer (Admin) | Direct match |
| Reports & Audit Logs | `GET /api/orders`, `GET /api/admin/audit-logs` | Bearer (Admin) | CSV export remains client-side from API data |
| Store Settings | `GET /api/settings`, `PUT /api/settings` | Bearer (Admin) | Direct match |
| Brands, Categories, Coupons, Customers, Reviews, Newsletter, Admin Users | `/api/brands`, `/api/categories`, `/api/coupons`, `/api/customers`, `/api/reviews`, `/api/newsletter/subscribers`, `/api/admin/users` | Bearer (Admin) | Available in backend; `admin.html` currently lacks dedicated tabs for some of these |
