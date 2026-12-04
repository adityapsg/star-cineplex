
import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Ticket, Menu, X, User, LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [searching, setSearching] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [isRegister, setIsRegister] = useState(false);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const navigate = useNavigate();
  const { user, login, register, logout } = useAuth();

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    navigate(`/?q=${encodeURIComponent(query)}`);
    setSearching(false);
    setOpen(false);
  };

  async function submitAuth(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      if (isRegister) {
        await register({ fullName, email, phone, password });
      } else {
        await login({ email, password });
      }

      setShowAuth(false);
      setFullName("");
      setEmail("");
      setPhone("");
      setPassword("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <header className="navbar">
        <div className="nav-inner">
          <Link to="/" className="logo">
            <span className="logo-mark">S</span>
            <span>
              STAR<span className="logo-light">CINEPLEX</span>
              <small>THE BIG SCREEN EXPERIENCE</small>
            </span>
          </Link>

          <nav className={open ? "nav-links open" : "nav-links"}>
            <a href="/#now-showing" onClick={() => setOpen(false)}>Now Showing</a>
            <a href="/#coming-soon" onClick={() => setOpen(false)}>Coming Soon</a>
            <a href="/#experience" onClick={() => setOpen(false)}>Experience</a>
          </nav>

          <div className="nav-actions">
            {searching ? (
              <form className="nav-search" onSubmit={submitSearch}>
                <input
                  autoFocus
                  placeholder="Search movies..."
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button aria-label="Search"><Search size={18} /></button>
              </form>
            ) : (
              <button className="nav-icon" aria-label="Search movies" onClick={() => setSearching(true)}>
                <Search />
              </button>
            )}

            <Link to="/my-tickets" className="my-tickets">
              <Ticket size={17} /> My tickets
            </Link>

            {user ? (
              <button className="nav-icon" onClick={logout} title={`Logout ${user.fullName}`}>
                <LogOut size={18} />
              </button>
            ) : (
              <button className="nav-icon" onClick={() => setShowAuth(true)} title="Login">
                <User size={19} />
                <span>Login</span>
              </button>
            )}

            <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">
              {open ? <X /> : <Menu />}
            </button>
          </div>
        </div>
      </header>

      {showAuth && (
        <div className="auth-overlay" onClick={() => setShowAuth(false)}>
          <div className="auth-modal" onClick={(e) => e.stopPropagation()}>
            <button className="auth-close" onClick={() => setShowAuth(false)}>×</button>

            <span className="eyebrow">STAR CINEPLEX ACCOUNT</span>
            <h2>{isRegister ? "Create your account" : "Welcome back"}</h2>
            <p>Sign in to keep all your movie tickets together.</p>

            <form onSubmit={submitAuth}>
              {isRegister && (
                <>
                  <input required placeholder="Full name" value={fullName}
                    onChange={(e) => setFullName(e.target.value)} />
                  <input required type="tel" placeholder="Phone number" value={phone}
                    onChange={(e) => setPhone(e.target.value)} />
                </>
              )}

              <input required type="email" placeholder="Email address" value={email}
                onChange={(e) => setEmail(e.target.value)} />

              <input required type="password" minLength={6} placeholder="Password" value={password}
                onChange={(e) => setPassword(e.target.value)} />

              {error && <p className="auth-error">{error}</p>}

              <button className="btn-primary auth-submit" disabled={submitting}>
                {submitting ? "Please wait..." : isRegister ? "Create Account" : "Login"}
              </button>
            </form>

            <p className="auth-switch">
              {isRegister ? "Already have an account?" : "New to Star Cineplex?"}
              <button onClick={() => {
                setIsRegister(!isRegister);
                setError("");
              }}>
                {isRegister ? " Login" : " Register"}
              </button>
            </p>
          </div>
        </div>
      )}
    </>
  );
}
