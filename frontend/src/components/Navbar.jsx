
import { useState } from "react";
import { Link } from "react-router-dom";
import LogoutButton from "./LogoutButton";

const dashboardPaths = {
  patient: "/patient/dashboard",
  doctor: "/doctor/dashboard",
  receptionist: "/receptionist/dashboard",
  admin: "/admin/dashboard",
};

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);

  let user = null;

  try {
    user = JSON.parse(localStorage.getItem("user"));
  } catch {
    user = null;
  }

  const token = localStorage.getItem("token");
  const dashboardPath = user && dashboardPaths[user.role];
  const isLoggedIn = Boolean(token && dashboardPath);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-header">
      <Link className="brand" to="/" aria-label="MediQueue home">
        <img
          src="/mediqueue-logo.svg"
          alt=""
          className="brand-logo"
        />
      </Link>

      <button
        className={`hamburger-btn ${menuOpen ? "active" : ""}`}
        type="button"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((prev) => !prev)}
      >
        <span></span>
        <span></span>
        <span></span>
      </button>

      <div className={`nav-menu ${menuOpen ? "nav-menu-open" : ""}`}>
        <nav aria-label="Main navigation">
          <a href="#how-it-works" onClick={closeMenu}>
            How it works
          </a>
          <a href="#doctors" onClick={closeMenu}>
            Available doctors
          </a>
          <a href="#track-token" onClick={closeMenu}>
            Track token
          </a>
        </nav>

        <div className="nav-actions">
          {isLoggedIn ? (
            <>
              <Link
                className="nav-register"
                to={dashboardPath}
                onClick={closeMenu}
              >
                Dashboard
              </Link>
              <LogoutButton />
            </>
          ) : (
            <>
              <Link
                className="nav-login"
                to="/login"
                onClick={closeMenu}
              >
                Login
              </Link>
              <Link
                className="nav-register"
                to="/register"
                onClick={closeMenu}
              >
                Register
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

export default Navbar;
