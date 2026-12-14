import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useAuth } from "../context/AuthContext.jsx";

const fields = [
  { name: "name", label: "Full name", type: "text", autoComplete: "name", maxLength: 80 },
  { name: "username", label: "Username (letters, numbers, - and _)", type: "text", autoComplete: "username", minLength: 3, maxLength: 30, pattern: "[a-zA-Z0-9_-]+" },
  { name: "email", label: "Email", type: "email", autoComplete: "email" },
  { name: "password", label: "Password (6+ characters)", type: "password", autoComplete: "new-password", minLength: 6 },
];

export default function Register() {
  const [form, setForm] = useState({ name: "", username: "", email: "", password: "", bio: "", avatar: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { saveSession } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const { data } = await api.post("/auth/register", form);
      saveSession(data);
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Could not create your account");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="auth" onSubmit={submit}>
      <h1>Create your account</h1>
      {error && <p className="error" role="alert">{error}</p>}
      {fields.map((f) => (
        <label key={f.name}>
          {f.label}
          <input
            type={f.type}
            required
            autoComplete={f.autoComplete}
            minLength={f.minLength}
            maxLength={f.maxLength}
            pattern={f.pattern}
            value={form[f.name]}
            onChange={(e) => setForm({ ...form, [f.name]: e.target.value })}
          />
        </label>
      ))}
      <label>
        Bio <span className="muted">(optional)</span>
        <textarea
          maxLength={300}
          placeholder="A little about you"
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
        />
      </label>
      <label>
        Avatar image URL <span className="muted">(optional)</span>
        <input
          type="url"
          placeholder="https://example.com/avatar.jpg"
          value={form.avatar}
          onChange={(e) => setForm({ ...form, avatar: e.target.value })}
        />
      </label>
      <button className="pill" disabled={busy}>{busy ? "Creating…" : "Sign up"}</button>
      <p className="muted">Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}
