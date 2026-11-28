const express = require("express");
const {
  getAllCategories,
  getAllCategoriesAdmin,
  getCategoryByIdAdmin,
  getCategoryBySlug,
  createCategory,
  updateCategory,
  deleteCategory,
} = require("../controllers/category.controller");
const { authenticate } = require("../middlewares/auth.middlewares");
const { authorize } = require("../middlewares/role.middlewares");
const router = express.Router();

router.get("/all", authenticate, authorize("admin"), getAllCategoriesAdmin);
router.get("/id/:id", authenticate, authorize("admin"), getCategoryByIdAdmin);
router.get("/", getAllCategories);
router.get("/:slug", getCategoryBySlug);
router.post("/", authenticate, authorize("admin"), createCategory);
router.put("/:id", authenticate, authorize("admin"), updateCategory);
router.delete("/:id", authenticate, authorize("admin"), deleteCategory);

module.exports = router;
