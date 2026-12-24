import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand-logo" onClick={closeMenu}>
          <span className="brand-badge">CB</span>
          <span>CareerBridge</span>
        </Link>

        <button
          type="button"
          className="menu-toggle"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        <div className={`navbar-collapse ${menuOpen ? 'open' : ''}`}>
          <nav className="nav-links">
            <NavLink to="/" end className="nav-link" onClick={closeMenu}>
              Home
            </NavLink>
            <NavLink to="/jobs" className="nav-link" onClick={closeMenu}>
              Browse Jobs
            </NavLink>

            {isAuthenticated && user?.role === 'jobseeker' && (
              <>
                <NavLink to="/seeker/dashboard" className="nav-link" onClick={closeMenu}>
                  Dashboard
                </NavLink>
                <NavLink to="/seeker/applications" className="nav-link" onClick={closeMenu}>
                  My Applications
                </NavLink>
                <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                  Profile
                </NavLink>
              </>
            )}

            {isAuthenticated && user?.role === 'employer' && (
              <>
                <NavLink to="/employer/dashboard" className="nav-link" onClick={closeMenu}>
                  Dashboard
                </NavLink>
                <NavLink to="/employer/post-job" className="nav-link" onClick={closeMenu}>
                  Post a Job
                </NavLink>
                <NavLink to="/employer/applications" className="nav-link" onClick={closeMenu}>
                  Manage Applications
                </NavLink>
                <NavLink to="/profile" className="nav-link" onClick={closeMenu}>
                  Profile
                </NavLink>
              </>
            )}

            {isAuthenticated && user?.role === 'admin' && (
              <NavLink to="/admin/dashboard" className="nav-link" onClick={closeMenu}>
                Admin Dashboard
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            {isAuthenticated ? (
              <>
                <span className="user-pill">
                  <span>{user?.name}</span>
                  <span className="role-chip">
                    {user?.role === 'admin'
                      ? 'Admin'
                      : user?.role === 'employer'
                        ? 'Employer'
                        : 'Job Seeker'}
                  </span>
                </span>
                <button type="button" className="btn btn-secondary btn-sm" onClick={handleLogout}>
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="btn btn-secondary btn-sm" onClick={closeMenu}>
                  Login
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm" onClick={closeMenu}>
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
