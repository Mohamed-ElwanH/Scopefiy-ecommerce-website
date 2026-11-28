# FRONTEND_TODO

- H1 (server/controllers/order.controller.js): updateOrderStatus now returns 400 for invalid status, 409 when reopening a finalized order; cancelOrder unchanged success shape but may 409. If frontend branches on 500/409 for these, adjust.
- M2+M3 (server/server.js): global JSON error handler added. Duplicates now 409 (was 500), validation/cast errors 400 (was 500), oversized upload 413. Error shape stays {error}; frontend that treats 400/409/413 differently from 500 must be checked.
