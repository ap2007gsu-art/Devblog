import { Routes, Route, Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import PostView from "./pages/PostView.jsx";
import Profile from "./pages/Profile.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Editor from "./pages/Editor.jsx";
import { useAuth } from "./context/AuthContext.jsx";

function LandingSidebar({ user }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const search = (event) => {
    event.preventDefault();
    const query = String(new FormData(event.currentTarget).get("q") || "").trim();
    navigate(query ? `/?q=${encodeURIComponent(query)}` : "/");
  };

  return (
    <aside className="landing-sidebar">
      <Link to="/" className="sidebar-brand">
        <span className="logo-mark" aria-hidden="true" />
        DevBlog
      </Link>
      <Link to="/write" className="btn-write"><span aria-hidden="true">✎</span> WRITE</Link>
      <form className="sidebar-search" role="search" onSubmit={search}>
        <input
          name="q"
          aria-label="Search stories"
          placeholder="Search stories"
          defaultValue={params.get("q") || ""}
        />
      </form>
      <nav className="sidebar-nav" aria-label="Main navigation">
        <Link to="/" className="sidebar-link"><span aria-hidden="true">▤</span> My Feed</Link>
        <Link to="/#latest-stories" className="sidebar-link"><span aria-hidden="true">◎</span> Explore</Link>
        {user && <Link to="/dashboard" className="sidebar-link"><span aria-hidden="true">▣</span> My posts</Link>}
      </nav>
      <div className="sidebar-footer">
        <Link
          to={user ? `/u/${user.username}` : "/login"}
          className="sidebar-account"
          aria-label={user ? "Your profile" : "Log in"}
        >
          <span className="avatar">{user?.name?.charAt(0).toUpperCase() || "?"}</span>
          <span>{user ? user.name : "Your profile"}</span>
        </Link>
      </div>
    </aside>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const { user } = useAuth();
  const isHome = pathname === "/";

  return (
    <>
      {isHome ? (
        <LandingSidebar user={user} />
      ) : (
        <Navbar />
      )}
      <div className={isHome ? "landing-main" : ""}>
        {isHome && (
          <header className="topbar">
            <span className="tagline">Blogging as a developer, done right!</span>
            <div className="actions">
              {user ? (
                <>
                  <Link className="btn" to="/dashboard">Dashboard</Link>
                  <Link className="btn btn-primary" to={`/u/${user.username}`}>My profile</Link>
                </>
              ) : (
                <>
                  <Link className="btn" to="/login">Log in</Link>
                  <Link className="btn btn-primary" to="/register">Create an account</Link>
                </>
              )}
            </div>
          </header>
        )}
        <main className={isHome ? "landing-content" : "container"}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/post/:slug" element={<PostView />} />
            <Route path="/u/:username" element={<Profile />} />

            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<Dashboard />} />
              <Route path="/write" element={<Editor />} />
              <Route path="/write/:id" element={<Editor />} />
            </Route>

            <Route path="*" element={<p className="muted">Page not found.</p>} />
          </Routes>
        </main>
      </div>
    </>
  );
}
