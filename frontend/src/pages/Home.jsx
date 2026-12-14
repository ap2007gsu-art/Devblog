import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import api from "../api/client.js";
import PostCard from "../components/PostCard.jsx";

export default function Home() {
  const [params, setParams] = useSearchParams();
  const q = params.get("q") || "";
  const tag = params.get("tag") || "";
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    setLoading(true);
    setError("");
    api
      .get("/posts", { params: { q: q || undefined, tag: tag || undefined } })
      .then(({ data }) => setPosts(data.posts))
      .catch((err) => setError(err.response?.data?.message || "Could not load posts"))
      .finally(() => setLoading(false));
  }, [q, tag]);

  return (
    <>
      <div className="announcement">
        <span className="announcement-label">DevBlog community</span>
        <p>Share what you’re learning and connect with developers.</p>
      </div>

      <section className="hero landing-hero">
        <p className="eyebrow">YOUR SPACE TO BUILD IN PUBLIC</p>
        <h1>Everything you need to share ideas as a developer</h1>
        <p className="muted">Write about what you’re making, share what you know, and find your people.</p>
        <div className="hero-actions">
          <Link className="pill" to="/register">Create your free account</Link>
          <Link className="hero-secondary" to="/login">Already have an account? Log in</Link>
        </div>
      </section>

      <section className="features" aria-label="DevBlog features">
        <article className="feature">
          <div className="blob" aria-hidden="true">✎</div>
          <h2>Write your way</h2>
          <p className="muted">Create clear, beautiful stories with a simple Markdown editor.</p>
        </article>
        <article className="feature">
          <div className="blob blob-green" aria-hidden="true">↗</div>
          <h2>Share your work</h2>
          <p className="muted">Publish projects, tutorials, and lessons with the developer community.</p>
        </article>
        <article className="feature">
          <div className="blob blob-lilac" aria-hidden="true">#</div>
          <h2>Find your people</h2>
          <p className="muted">Explore useful ideas and discover writers through topics and search.</p>
        </article>
      </section>

      {(q || tag) && (
        <div className="filters">
          {tag && (
            <button className="tag" onClick={() => setParams(q ? { q } : {})}>
              #{tag} ✕
            </button>
          )}
          {q && <span className="muted">Results for “{q}”</span>}
        </div>
      )}

      <h2 className="section-heading" id="latest-stories">Latest stories</h2>
      {error ? (
        <p className="error" role="alert">{error}</p>
      ) : loading ? (
        <p className="muted">Loading posts…</p>
      ) : posts.length === 0 ? (
        <p className="muted">
          No posts found. <Link to="/write">Write the first one</Link>.
        </p>
      ) : (
        posts.map((p) => <PostCard key={p._id} post={p} />)
      )}
    </>
  );
}
