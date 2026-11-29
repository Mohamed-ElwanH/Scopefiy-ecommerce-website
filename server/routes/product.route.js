const express = require("express");
const { authenticate } = require("../middlewares/auth.middlewares");
const {
  getAllProducts,
  getAllProductsAdmin,
  getProductByIdAdmin,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct,
} = require("../controllers/product.controller");
const { authorize } = require("../middlewares/role.middlewares");
const { upload, rejectUploads } = require("../middlewares/uploads.middleware");
const router = express.Router();

router.get("/all", authenticate, authorize("admin"), getAllProductsAdmin);
router.get("/id/:id", authenticate, authorize("admin"), getProductByIdAdmin);
router.get("/", getAllProducts);
router.get("/:id", getProductById);
router.get("/:slug", getProductBySlug);
router.post(
  "/",
  authenticate,
  authorize("admin"),
  upload.array("images"),
  rejectUploads,
  createProduct,
);
router.put(
  "/:id",
  authenticate,
  authorize("admin"),
  upload.array("images"),
  rejectUploads,
  updateProduct,
);
router.delete("/:id", authenticate, authorize("admin"), deleteProduct);
module.exports = router;
