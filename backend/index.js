import "dotenv/config";
import express from "express";
import cors from "cors";
import { connectDb } from "./src/config/connectdb.js";
import authRoutes from "./src/config/routes/auth.route.js";
import postRoutes from "./src/config/routes/posts.route.js";
import userRoutes from "./src/config/routes/users.route.js";
import { notFound, errorHandler } from "./src/config/middleware/error.middleware.js";

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL || "http://localhost:5173" }));
app.use(express.json({ limit: "1mb" }));

app.get("/api/health", (req, res) => res.json({ ok: true }));
app.use("/api/auth", authRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/users", userRoutes);

app.use(notFound);
app.use(errorHandler);

const port = process.env.PORT || 5000;

if (!process.env.JWT_SECRET) {
  console.error("JWT_SECRET is not configured");
  process.exit(1);
}

connectDb()
  .then(() => app.listen(port, () => console.log(`API running on port ${port}`)))
  .catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
  });