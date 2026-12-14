import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import api from "../api/client.js";
import PostCard from "../components/PostCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

export default function Profile() {
  const { username } = useParams();
  const { user: signedInUser, updateUser } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ name: "", bio: "", avatar: "" });
  const [status, setStatus] = useState("");

  useEffect(() => {
    setData(null);
    setError("");
    api
      .get(`/users/${username}`)
      .then(({ data: profile }) => {
        setData(profile);
        setForm({
          name: profile.user.name || "",
          bio: profile.user.bio || "",
          avatar: profile.user.avatar || "",
        });
      })
      .catch((err) => setError(err.response?.data?.message || "Could not load this profile"));
  }, [username]);

  if (error) return <p className="muted">{error}</p>;
  if (!data) return <p className="muted">Loading…</p>;

  const { user: profileUser, posts } = data;
  const isOwner = signedInUser?.id === profileUser.id;

  const saveProfile = async (event) => {
    event.preventDefault();
    setSaving(true);
    setStatus("");
    try {
      const { data: response } = await api.put("/users/me", form);
      setData((current) => ({ ...current, user: response.user }));
      updateUser(response.user);
      setStatus("Profile updated.");
      setEditing(false);
    } catch (err) {
      setStatus(err.response?.data?.message || "Could not update your profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <section className="profile">
        {profileUser.avatar ? (
          <img className="profile-avatar" src={profileUser.avatar} alt="" />
        ) : (
          <div className="profile-avatar-fallback" aria-hidden="true">
            {profileUser.name.charAt(0).toUpperCase()}
          </div>
        )}
        <div className="profile-info">
          <h1>{profileUser.name}</h1>
          <p className="muted">@{profileUser.username}</p>
          {profileUser.bio && <p>{profileUser.bio}</p>}
        </div>
        {isOwner && (
          <button className="btn" type="button" onClick={() => setEditing((current) => !current)}>
            {editing ? "Cancel" : "Edit profile"}
          </button>
        )}
      </section>
      {status && <p className={status === "Profile updated." ? "success" : "error"} role="status">{status}</p>}
      {editing && isOwner && (
        <form className="profile-editor" onSubmit={saveProfile}>
          <h2>Edit your profile</h2>
          <label>
            Display name
            <input
              required
              maxLength={80}
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
            />
          </label>
          <label>
            Bio
            <textarea
              maxLength={300}
              placeholder="A little about you"
              value={form.bio}
              onChange={(event) => setForm({ ...form, bio: event.target.value })}
            />
          </label>
          <label>
            Avatar image URL
            <input
              type="url"
              placeholder="https://example.com/avatar.jpg"
              value={form.avatar}
              onChange={(event) => setForm({ ...form, avatar: event.target.value })}
            />
          </label>
          <div className="actions">
            <button className="pill" disabled={saving}>{saving ? "Saving…" : "Save profile"}</button>
            <span className="muted">Bio is limited to 300 characters.</span>
          </div>
        </form>
      )}
      <div className="row">
        <h2>Published posts</h2>
        <span className="muted">{posts.length} {posts.length === 1 ? "post" : "posts"}</span>
      </div>
      {posts.length === 0 ? (
        <p className="muted">No published posts yet.</p>
      ) : (
        posts.map((p) => <PostCard key={p._id} post={p} />)
      )}
    </>
  );
}
