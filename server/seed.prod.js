/**
 * PRODUCTION catalog seed.
 *
 * Run:   npm run seed:prod     (requires NODE_ENV=production and MONGO_URI,
 *                               plus ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD)
 *
 * Seeds ONLY the catalog (categories, subcategories, products - the same
 * shared data as the dev seed, edge cases included). No sample users, carts,
 * orders or testimonials.
 *
 * Safe to re-run: nothing is dropped or overwritten - documents are inserted
 * only when their slug is missing, so real users/orders are never touched.
 * Creates exactly one admin from env vars (skipped if name/email already
 * exists). Never prints passwords or env values - counts only.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const { castIds, categories, subcategories, products } = require("./seed.data");

//production only seeds the visible catalog: drop anything inactive or
//soft-deleted, then drop products whose category/subcategory did not survive
const activeCategories = categories.filter(
  (c) => c.isActive !== false && c.isDeleted !== true,
);
const activeSubCategories = subcategories.filter(
  (s) => s.isActive !== false && s.isDeleted !== true,
);
const categoryIds = new Set(activeCategories.map((c) => String(c._id)));
const subCategoryIds = new Set(activeSubCategories.map((s) => String(s._id)));
const visibleProducts = products.filter((p) => {
  if (p.isActive === false || p.isDeleted === true) return false;
  if (!categoryIds.has(String(p.category))) return false;
  return (p.subCategory || []).every((s) => subCategoryIds.has(String(s)));
});

const MONGO_URI = process.env.MONGO_URI;
const ADMIN_NAME = process.env.ADMIN_NAME;
const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

if (process.env.NODE_ENV !== "production") {
  console.error("Refusing to run: NODE_ENV must be \"production\".");
  process.exit(1);
}
if (!MONGO_URI) {
  console.error("Refusing to run: MONGO_URI is missing.");
  process.exit(1);
}
if (!ADMIN_NAME || !ADMIN_EMAIL || !ADMIN_PASSWORD) {
  console.error("Refusing to run: ADMIN_NAME, ADMIN_EMAIL and ADMIN_PASSWORD must all be set.");
  process.exit(1);
}
if (ADMIN_PASSWORD.length < 12) {
  console.error("Refusing to run: ADMIN_PASSWORD must be at least 12 characters.");
  process.exit(1);
}

//insert each document only when its slug is missing (never overwrites)
async function upsertBySlug(db, collection, docs) {
  let inserted = 0;
  for (const doc of docs) {
    const result = await db
      .collection(collection)
      .updateOne({ slug: doc.slug }, { $setOnInsert: castIds(doc) }, { upsert: true });
    if (result.upsertedCount) inserted++;
  }
  return { inserted, total: docs.length };
}

async function main() {
  await mongoose.connect(MONGO_URI);
  const db = mongoose.connection.db;
  console.log("Connected (production catalog seed)");

  const skipped = {
    categories: categories.length - activeCategories.length,
    subcategories: subcategories.length - activeSubCategories.length,
    products: products.length - visibleProducts.length,
  };

  const categoryRes = await upsertBySlug(db, "categories", activeCategories);
  const subCategoryRes = await upsertBySlug(db, "subcategories", activeSubCategories);
  const productRes = await upsertBySlug(db, "products", visibleProducts);

  //exactly one admin: skipped when the name or email already exists
  const existingAdmin = await db.collection("users").findOne({
    $or: [{ name: ADMIN_NAME }, { email: ADMIN_EMAIL }],
  });
  let adminStatus = "skipped (already exists)";
  if (!existingAdmin) {
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
    await db.collection("users").insertOne({
      name: ADMIN_NAME,
      email: ADMIN_EMAIL,
      role: "admin",
      password: passwordHash,
      gender: "male", //required by the User schema
      addresses: [],
      isBlocked: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    adminStatus = "created";
  }

  console.log("Production seed:");
  console.log(`  categories    ${activeCategories.length} seeded, ${skipped.categories} skipped (${categoryRes.inserted} newly inserted)`);
  console.log(`  subcategories ${activeSubCategories.length} seeded, ${skipped.subcategories} skipped (${subCategoryRes.inserted} newly inserted)`);
  console.log(`  products      ${visibleProducts.length} seeded, ${skipped.products} skipped (${productRes.inserted} newly inserted)`);
  console.log(`  admin         ${adminStatus}`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error("Prod seed failed:", err.message);
  process.exit(1);
});
