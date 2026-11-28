# BACKEND_REVIEW

Note: `server/backup-before-seed.json` exists in the repo and contains credentials-like data — should not be committed publicly.

## High

H1 | High | order.controller.js:cancelOrder, updateOrderStatus | CONFIRMED — cancelOrder sets "canceled by user" and updateOrderStatus accepts "canceled by admin"/"rejected"/"refunded" without restoring product stock, so every cancel/refund permanently loses inventory (PUT /api/order/cancel, PUT /api/order/status/:id) | Add `$inc: { stock: +qty }` per order product on these terminal statuses

H2 | High | user.controller.js:createUser | CONFIRMED — no try/catch (duplicate email → uncaught E11000 → default HTML 500 via POST /api/user), no password rules (1-char ok), `name` not unique but login does `User.findOne({name})` so a new user can register the admin's name and break/redirect admin login (POST /api/user) | Wrap in try/catch, add password min-length/complexity check, add `unique: true` on name + 409 handling

H3 | High | cart.controller.js:addItem, updateItemQuantity, mergeGuestCart | CONFIRMED — no stock check in any of the three; addItem accepts non-integer/non-numeric quantity (NaN passes `quantity < 1` and poisons `+=`); updateItemQuantity sets quantity with zero validation (0/negative/float pass); mergeGuestCart has no try/catch so a bad `gi.productId` (CastError) crashes the request (PUT /api/cart/item, PUT /api/cart/item/quantity, POST /api/cart/merge) | Validate integer quantity ≥1, check `quantity <= product.stock`, wrap mergeGuestCart body in try/catch

H4 | Medium | product.controller.js:updateProduct, category.controller.js:updateCategory, subCategory.controller.js:updateSubCategory | CONFIRMED — `req.body` passed straight to findByIdAndUpdate, so an admin PUT can set isDeleted/isActive/isTopSale or inject a duplicate slug (→ uncaught E11000 500) (PUT /api/product/:id, /api/category/:id, /api/subCategory/:id) | Whitelist fields (name/desc/price/stock/category/subCategory/slug/isActive) before the update

## Medium

M1 | Medium | product.controller.js:getAllProducts, category.controller.js:getAllCategories, subCategory.controller.js:getAllSubCategories (+ getSubCategoryBySlug, getCategoryBySlug) | CONFIRMED — public GETs return soft-deleted and inactive records; category/subCategory slug lookups also ignore isDeleted/isActive (GET /api/product/, /api/category/, /api/subCategory/, /api/category/:slug) | Add `{ isDeleted: false, isActive: true }` filter (and to the slug queries)

M2 | Medium | server.js (no error middleware) | No global error handler: uncaught async errors and multer errors (disallowed extension, >2MB file) fall through to Express's default HTML 500, breaking the JSON response shape (POST /api/product with .pdf or 3MB image) | Add 4-arg error middleware returning JSON, mount after routes

M3 | Medium | category.controller.js:createCategory, subCategory.controller.js:createSubCategory, product.controller.js:createProduct, user.controller.js:createUser | Duplicate-key errors (unique slug, unique email) uncaught → generic 500 instead of 409 (POST /api/category with existing slug) | Catch e.code === 11000 → 409

M4 | Medium | middlewares/uploads.middleware.js:fileFilter/storage | Extension-only filter (mimetype ignored) and `filename` embeds unsanitized `file.originalname` (can contain path chars); exploit = admin uploads crafted filename (POST /api/product) | Use mimetype whitelist + sanitized/parsed basename in filename

M5 | Medium | server.js (CORS commented out, lines 8-12) | UNCERTAIN — CORS fully disabled; if the Angular app on :4200 is served cross-origin without a dev proxy, every browser call fails | Uncomment/configure cors, or confirm dev proxy

M6 | Medium | product.controller.js:createProduct | No `min: 0`/positive check on price (schema allows negative price) and category/subCategory existence never verified → product referencing nonexistent category (POST /api/product) | Validate price ≥ 0 and category exists before create

## Low

L1 | Low | order.controller.js:createOrder | CONFIRMED — invalid-address branch (line 31-34) calls abortTransaction but never `session.endSession()`, leaking a session per failed request (POST /api/order with bad addressId) | Add `session.endSession()` before the return; note transactions also require a replica set (UNCERTAIN env dependency)

L2 | Low | auth.controller.js:login | Invalid credentials return 404 (should be 401) and a bare-string body `res.status(404).json("Invalid username or password")`, inconsistent with `{error}` shape (POST /api/auth/login with wrong password) | Return 401 with `{error: ...}`

L3 | Low | order.controller.js:createOrder | Out-of-stock / unavailable-product / price-changed errors all return 500 (should be 400/409); business errors treated as server faults (POST /api/order) | Return 409 for out-of-stock/unavailable, 409 for price-changed

L4 | Low | user.controller.js:updateAddress | `Object.assign(address, req.body)` is mass assignment on the subdocument (client PUT /api/user/me/addresses/:id with extra fields rewrites isDefault etc.) | Whitelist address fields

L5 | Low | category.controller.js:deleteCategory, subCategory.controller.js:deleteSubCategory | No cascade: products still reference deleted category, product.subCategory arrays keep stale ids (DELETE /api/category/:id) | Soft-delete/flag dependent subcategories and warn on products

L6 | Low | cart.controller.js:confirmPriceChange | Confirms price for deleted/inactive products (no isDeleted/isActive check) (PUT /api/cart/item/confirm-price/:id) | Same 404 check as addItem

L7 | Low | reports.controller.js:getSalesReport | `new Date(startDate/endDate)` accepts garbage → Invalid Date matches nothing, silently empty report (GET /api/reports/sales?startDate=abc) | Validate date params, 400 on invalid

L8 | Low | order.route.js (preventBlocked on PUT /cancel) | Blocked users cannot cancel their own pending orders — cancel is user-protective, not a purchase action (PUT /api/order/cancel as blocked user) | Drop preventBlocked from cancel route (confirm intended)

L9 | Low | category.controller.js:createCategory, subCategory.controller.js:createSubCategory, product.controller.js:createProduct | Successful creates return 200 while createUser/createOrder return 201 — inconsistent status codes (POST /api/category etc.) | Use 201 for creates

L10 | Low | auth.controller.js:login | No validation that `name`/`password` exist in body; undefined password → bcrypt.compare(undefined) throws → 500 instead of 400 (POST /api/auth/login with empty body) | Check inputs, 400 early

## Verified suspects summary

1. cancelOrder/updateOrderStatus stock restore — CONFIRMED (H1)
2. Public list endpoints leak deleted/inactive — CONFIRMED (M1)
3. req.body straight to findByIdAndUpdate — CONFIRMED (H4)
4. Cart stock/quantity validation + mergeGuestCart try/catch — CONFIRMED (H3)
5. createUser try/catch, password rules, unique name — CONFIRMED (H2)
6. createOrder missing endSession on invalid address — CONFIRMED (L1)
