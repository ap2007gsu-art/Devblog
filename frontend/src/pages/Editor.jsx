import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api/client.js";
import Markdown from "../components/Markdown.jsx";

export default function Editor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [postId, setPostId] = useState(id || null);
  const [post, setPost] = useState({ title: "", tags: "", content: "" });
  const [status, setStatus] = useState("");
  const [saving, setSaving] = useState(false);

  // Load an existing post when editing
  useEffect(() => {
    if (!id) return;
    api
      .get(`/posts/manage/${id}`)
      .then(({ data }) =>
        setPost({
          title: data.post.title === "Untitled" ? "" : data.post.title,
          tags: data.post.tags.join(", "),
          content: data.post.content,
        })
      )
      .catch(() => setStatus("Could not load this post"));
  }, [id]);

  const update = (key) => (e) => setPost({ ...post, [key]: e.target.value });

  const save = async (publish) => {
    setSaving(true);
    setStatus("");
    const body = {
      title: post.title,
      content: post.content,
      tags: post.tags.split(",").map((t) => t.trim()).filter(Boolean),
      status: publish ? "published" : "draft",
    };
    try {
      const { data } = postId
        ? await api.put(`/posts/${postId}`, body)
        : await api.post("/posts", body);
      setPostId(data.post._id);
      if (publish) {
        navigate(`/post/${data.post.slug}`);
      } else {
        setStatus("Draft saved");
      }
    } catch (err) {
      setStatus(err.response?.data?.message || "Could not save");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <input
        className="title-input"
        placeholder="Post title"
        aria-label="Post title"
        value={post.title}
        onChange={update("title")}
      />
      <input
        placeholder="Tags, comma separated (react, nodejs)"
        aria-label="Tags"
        value={post.tags}
        onChange={update("tags")}
      />
      <div className="split">
        <textarea
          aria-label="Markdown content"
          placeholder="Write in Markdown. Use ```js to highlight code."
          value={post.content}
          onChange={update("content")}
        />
        <div className="prose">
          <Markdown content={post.content} />
        </div>
      </div>
      <div className="actions">
        {status && <span className="muted" role="status">{status}</span>}
        <button className="btn" onClick={() => save(false)} disabled={saving}>Save draft</button>
        <button className="pill" onClick={() => save(true)} disabled={saving}>Publish</button>
      </div>
    </div>
  );
}
