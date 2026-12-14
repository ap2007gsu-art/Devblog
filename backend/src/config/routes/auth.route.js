import { Router } from "express";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();
const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

router.post("/register", async (req, res) => {
  const { name, username, email, password, bio = "", avatar = "" } = req.body || {};
  if (!name || !username || !email || !password) {
    return res.status(400).json({ message: "Name, username, email and password are required" });
  }
  if (typeof bio !== "string" || typeof avatar !== "string") {
    return res.status(400).json({ message: "Bio and avatar must be strings" });
  }
  if (password.length < 6) {
    return res.status(400).json({ message: "Password must be at least 6 characters" });
  }
  const user = await User.create({ name, username, email, password, bio, avatar });
  res.status(201).json({ token: signToken(user._id), user: user.toPublic() });
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body || {};
  const user = await User.findOne({ email: String(email || "").toLowerCase() }).select("+password");
  if (!user || !(await user.comparePassword(password))) {
    return res.status(401).json({ message: "Wrong email or password" });
  }
  res.json({ token: signToken(user._id), user: user.toPublic() });
});

router.get("/me", requireAuth, (req, res) => {
  res.json({ user: req.user.toPublic() });
});

export default router;
