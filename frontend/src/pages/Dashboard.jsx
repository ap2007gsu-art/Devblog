import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";

export default function Dashboard() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const load = async () => {
    setError("");
    try {
      const { data } = await api.get("/posts/mine");
      setPosts(data.posts);
    } catch (err) {
      setError(err.response?.data?.message || "Could not load your posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const togglePublish = async (post) => {
    setError("");
    try {
      await api.patch(`/posts/${post._id}/publish`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not update this post");
    }
  };

  const remove = async (post) => {
    if (!window.confirm(`Delete “${post.title}”? This cannot be undone.`)) return;
    setError("");
    try {
      await api.delete(`/posts/${post._id}`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not delete this post");
    }
  };

  return (
    <>
      <div className="row">
        <h1>Your posts</h1>
        <Link to="/write" className="pill">New post</Link>
      </div>

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? (
        <p className="muted">Loading posts…</p>
      ) : !error && posts.length === 0 ? (
        <p className="muted">No posts yet. Write your first one.</p>
      ) : null}

      <ul className="list">
        {posts.map((p) => (
          <li key={p._id} className="card row">
            <div>
              <strong>{p.title}</strong>{" "}
              <span className="tag" style={{ cursor: "default" }}>{p.status}</span>
            </div>
            <div className="actions">
              <Link to={`/write/${p._id}`}>Edit</Link>
              <button className="linkish" onClick={() => togglePublish(p)}>
                {p.status === "draft" ? "Publish" : "Unpublish"}
              </button>
              <button className="linkish danger" onClick={() => remove(p)}>Delete</button>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
