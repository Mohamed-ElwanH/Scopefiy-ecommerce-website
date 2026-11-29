# FRONTEND_TODO

- H1 (server/controllers/order.controller.js): updateOrderStatus now returns 400 for invalid status, 409 when reopening a finalized order; cancelOrder unchanged success shape but may 409. If frontend branches on 500/409 for these, adjust.
- M2+M3 (server/server.js): global JSON error handler added. Duplicates now 409 (was 500), validation/cast errors 400 (was 500), oversized upload 413. Error shape stays {error}; frontend that treats 400/409/413 differently from 500 must be checked.
- M1 (product/category/subCategory routes): ✅ DONE (frontend F1) — admin screens now use /all and /id/:id via getAllProductsAdmin/getProductByIdAdmin/getAllCategoriesAdmin/getAllSubCategoriesAdmin (productadminlist, productform, categoryadmin, subcategoryadmin). Public lists remain filtered.
- H3 (server/controllers/cart.controller.js): cart endpoints now return 400 for non-integer/<1 quantity and 409 "Not enough stock" when cart total exceeds stock; mergeGuestCart silently skips invalid/unavailable lines and clamps to stock. Frontend should surface 400/409 messages.
- H2 (POST /api/user, /api/user/admin): now 400 when name missing/empty or password < 8 chars, 409 when name already taken. Register form should enforce min password length 8 and show 409 message.
- L3 (POST /api/order): "Cart is empty" is now 409 {error} (was 400 {message}); out-of-stock and unavailable-product errors are now 409 (was 500). Frontend must stop expecting the old 400 {message} shape for empty cart and handle 409 business errors without redirecting to /login.
- L7 (GET /api/reports/sales): invalid startDate/endDate query values now return 400 (previously silently empty report); endDate is inclusive of the whole day.
- L2 (POST /api/auth/login): invalid credentials now return 401 {error: "Invalid username or password"} (was 404 with a bare string body); missing/non-string name or password returns 400. Frontend must check for 401 instead of 404 and read the error from the object. errorInterceptor must not redirect on a 401 from a URL containing /login, or the error message is lost.
- M6 (POST /api/product): now 400 "Price must be a non-negative number" for missing/invalid/negative price and 400 for missing/invalid/nonexistent category. Admin product form should surface these and validate price client-side.
- L6 (confirm price change): returns 404 for deleted/inactive product.
