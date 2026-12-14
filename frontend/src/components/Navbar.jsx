import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const submitSearch = (e) => {
    e.preventDefault();
    const q = new FormData(e.currentTarget).get("q").trim();
    navigate(q ? `/?q=${encodeURIComponent(q)}` : "/");
  };

  return (
    <header className="nav">
      <Link to="/" className="brand">DevBlog</Link>
      <form onSubmit={submitSearch} role="search">
        <input name="q" placeholder="Search posts" aria-label="Search posts" defaultValue={params.get("q") || ""} />
      </form>
      <nav>
        {user ? (
          <>
            <Link to="/write">Write</Link>
            <Link to="/dashboard">Dashboard</Link>
            <Link to={`/u/${user.username}`}>Profile</Link>
            <button
              className="linkish"
              onClick={() => {
                logout();
                navigate("/");
              }}
            >
              Log out
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Log in</Link>
            <Link to="/register" className="pill">Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
