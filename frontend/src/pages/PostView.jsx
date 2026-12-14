import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api from "../api/client.js";
import Markdown from "../components/Markdown.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function PostView() {
  const { slug } = useParams();
  const { user } = useAuth();
  const [post, setPost] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    setPost(null);
    setError("");
    api
      .get(`/posts/${slug}`)
      .then(({ data }) => setPost(data.post))
      .catch((err) => setError(err.response?.data?.message || "Post not found"));
  }, [slug]);

  if (error) return <p className="muted">{error}</p>;
  if (!post) return <p className="muted">Loading…</p>;

  const isOwner = user && user.id === post.author._id;

  return (
    <article>
      <h1>{post.title}</h1>
      <div className="meta">
        <Link to={`/u/${post.author.username}`}>@{post.author.username}</Link>
        <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
        {isOwner && <Link to={`/write/${post._id}`}>Edit</Link>}
      </div>
      <div className="tags" style={{ marginBottom: 24 }}>
        {post.tags.map((t) => (
          <Link key={t} className="tag" to={`/?tag=${encodeURIComponent(t)}`}>#{t}</Link>
        ))}
      </div>
      <div className="prose">
        <Markdown content={post.content} />
      </div>
    </article>
  );
}
