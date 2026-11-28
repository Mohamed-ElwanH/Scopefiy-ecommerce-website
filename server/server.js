require("dotenv").config();

const express = require("express");
const path = require("path");
const multer = require("multer");
const connectDB = require("./config/db.config.js");
const cors = require("cors");
const app = express();
// app.use(
//   cors({
//     origin: "http://localhost:4200", //angular server
//   }),
// );
connectDB();
app.use(express.json());
//serve uploaded product images (multer writes them into server/uploads)
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

//routing
const userRoute = require("./routes/user.route.js");
const authRoute = require("./routes/auth.route.js");
const productRoute = require("./routes/product.route.js");
const categoryRoute = require("./routes/category.route.js");
const subCategoryRoute = require("./routes/subCategory.route.js");
const cartRoute = require("./routes/cart.route.js");
const orderRoute = require("./routes/order.route.js");
const testimonialRoute = require("./routes/testimonial.route.js");
const reportsRoute = require("./routes/reports.route.js");

app.use("/api/user/", userRoute);
app.use("/api/auth/", authRoute);
app.use("/api/product/", productRoute);
app.use("/api/category", categoryRoute);
app.use("/api/subCategory", subCategoryRoute);
app.use("/api/cart", cartRoute);
app.use("/api/order", orderRoute);
app.use("/api/testimonial", testimonialRoute);
app.use("/api/reports", reportsRoute);
//global JSON error handler
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  let status = err.status || 500;
  if (err.code === 11000)
    return res
      .status(409)
      .json({ error: `Duplicate value for ${Object.keys(err.keyPattern || { "": 1 }).join(", ")}` });
  else if (err.name === "ValidationError") status = 400;
  else if (err.name === "CastError")
    return res.status(400).json({ error: `Invalid ${err.path}` });
  else if (err instanceof multer.MulterError)
    status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
  res.status(status).json({ error: err.message });
});
//listen
const PORT = process.env.PORT;
app.listen(PORT, (_) => console.log(`Server started at port: ${PORT}`));
