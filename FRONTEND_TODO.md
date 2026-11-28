# FRONTEND_TODO

- H1 (server/controllers/order.controller.js): updateOrderStatus now returns 400 for invalid status, 409 when reopening a finalized order; cancelOrder unchanged success shape but may 409. If frontend branches on 500/409 for these, adjust.
