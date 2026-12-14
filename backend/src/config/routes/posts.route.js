import { Router } from "express";
import Post from "../models/post.model.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

const makeSlug = (title) =>
  title.toLowerCase().replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-").slice(0, 80) +
  "-" + Date.now().toString(36);

const makeExcerpt = (md) =>
  md
    .replace(/```[\s\S]*?```/g, "")
    .replace(/[#*_`>\[\]()~-]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 200);

const cleanTags = (tags = []) =>
  [...new Set(
    tags.map((t) => String(t).toLowerCase().trim().replace(/[^a-z0-9+#.-]/g, "")).filter(Boolean)
  )].slice(0, 5);

const withAuthor = (query) => query.populate("author", "name username avatar");

// Loads a post the current user owns, or sends the error response and returns null
async function findOwned(req, res) {
  const post = await Post.findById(req.params.id);
  if (!post) {
    res.status(404).json({ message: "Post not found" });
    return null;
  }
  if (!post.author.equals(req.user._id)) {
    res.status(403).json({ message: "You can only change your own posts" });
    return null;
  }
  return post;
}

// Public feed: published posts, with optional ?q= search and ?tag= filter
router.get("/", async (req, res) => {
  const filter = { status: "published" };
  if (req.query.tag) filter.tags = String(req.query.tag).toLowerCase();
  if (req.query.q) filter.$text = { $search: String(req.query.q) };

  const posts = await withAuthor(
    Post.find(filter).sort({ publishedAt: -1 }).limit(30)
  );
  res.json({ posts });
});

// Current user's posts, drafts included (must come before "/:slug")
router.get("/mine", requireAuth, async (req, res) => {
  const posts = await Post.find({ author: req.user._id }).sort({ updatedAt: -1 });
  res.json({ posts });
});

// Owner loads one post for editing, draft or published
router.get("/manage/:id", requireAuth, async (req, res) => {
  const post = await findOwned(req, res);
  if (!post) return;
  res.json({ post });
});

// Public read of a published post by slug
router.get("/:slug", async (req, res) => {
  const post = await withAuthor(Post.findOne({ slug: req.params.slug, status: "published" }));
  if (!post) return res.status(404).json({ message: "Post not found" });
  res.json({ post });
});

router.post("/", requireAuth, async (req, res) => {
  const { content = "", tags, status = "draft" } = req.body || {};
  const title = String(req.body?.title || "").trim() || "Untitled";

  const post = await Post.create({
    author: req.user._id,
    title,
    slug: makeSlug(title),
    content,
    excerpt: makeExcerpt(content),
    tags: cleanTags(tags),
    status,
    publishedAt: status === "published" ? new Date() : undefined,
  });
  res.status(201).json({ post });
});

router.put("/:id", requireAuth, async (req, res) => {
  const post = await findOwned(req, res);
  if (!post) return;

  const { title, content, tags, status } = req.body || {};
  if (title !== undefined) post.title = String(title).trim() || "Untitled";
  if (content !== undefined) {
    post.content = content;
    post.excerpt = makeExcerpt(content);
  }
  if (tags !== undefined) post.tags = cleanTags(tags);
  if (status && status !== post.status) {
    post.status = status;
    if (status === "published" && !post.publishedAt) post.publishedAt = new Date();
  }

  await post.save();
  res.json({ post });
});

// Toggles between draft and published
router.patch("/:id/publish", requireAuth, async (req, res) => {
  const post = await findOwned(req, res);
  if (!post) return;

  post.status = post.status === "draft" ? "published" : "draft";
  if (post.status === "published" && !post.publishedAt) post.publishedAt = new Date();
  await post.save();
  res.json({ post });
});

router.delete("/:id", requireAuth, async (req, res) => {
  const post = await findOwned(req, res);
  if (!post) return;

  await post.deleteOne();
  res.json({ message: "Post deleted" });
});

export default router;