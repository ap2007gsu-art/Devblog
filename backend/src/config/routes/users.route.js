import { Router } from "express";
import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

// Public author profile with published posts
router.get("/:username", async (req, res) => {
  const user = await User.findOne({ username: req.params.username.toLowerCase() });
  if (!user) return res.status(404).json({ message: "User not found" });

  const posts = await Post.find({ author: user._id, status: "published" })
    .sort({ publishedAt: -1 })
    .populate("author", "name username avatar");

  res.json({ user: user.toPublic(), posts });
});

// Update the signed-in user's profile
router.put("/me", requireAuth, async (req, res) => {
  const { name, bio, avatar } = req.body || {};
  if (name !== undefined) req.user.name = name;
  if (bio !== undefined) req.user.bio = bio;
  if (avatar !== undefined) req.user.avatar = avatar;

  await req.user.save();
  res.json({ user: req.user.toPublic() });
});

export default router;