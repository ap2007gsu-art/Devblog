import { Link } from "react-router-dom";

export default function PostCard({ post }) {
  return (
    <article className="card">
      <div className="meta">
        <Link to={`/u/${post.author.username}`}>@{post.author.username}</Link>
        <span>{new Date(post.publishedAt || post.createdAt).toLocaleDateString()}</span>
      </div>
      <h2>
        <Link to={`/post/${post.slug}`}>{post.title}</Link>
      </h2>
      <p className="muted">{post.excerpt}</p>
      <div className="tags">
        {post.tags.map((t) => (
          <Link key={t} className="tag" to={`/?tag=${encodeURIComponent(t)}`}>
            #{t}
          </Link>
        ))}
      </div>
    </article>
  );
}
