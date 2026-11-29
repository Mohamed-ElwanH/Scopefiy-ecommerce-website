/**
 * Vercel serverless entrypoint for the Express API.
 *
 * Exports (req, res) => app(req, res) with a Mongoose connection cached
 * across warm invocations. Local/Render runs keep using server.js directly.
 */
require("dotenv").config();
const mongoose = require("mongoose");
const app = require("../server.js");

//in-flight connect promise (null when the last connect settled or failed)
let connectPromise = null;

async function connect() {
  //reuse an established connection
  if (mongoose.connection.readyState === 1) return mongoose.connection;
  //reuse the in-flight connect, or start one; reset on failure so the
  //next invocation retries instead of caching the error
  if (!connectPromise) {
    connectPromise = mongoose
      .connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 8000,
      })
      .then(() => mongoose.connection)
      .catch((err) => {
        connectPromise = null;
        throw err;
      });
  }
  return connectPromise;
}

module.exports = async (req, res) => {
  try {
    await connect();
  } catch (err) {
    console.error("DB connect failed:", err.message);
    return res.status(500).json({ error: "Database unavailable" });
  }
  return app(req, res);
};
