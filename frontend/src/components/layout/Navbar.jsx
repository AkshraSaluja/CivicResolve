import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';

function HamburgerIcon({ open }) {
  return (
    <svg
      className="h-6 w-6"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {open ? (
        <>
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </>
      ) : (
        <>
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </>
      )}
    </svg>
  );
}

const linkClasses = 'font-sans text-sm text-ink hover:text-primary transition-colors duration-150';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  function handleLogout() {
    logout();
    setMenuOpen(false);
  }

  function renderLinks(onNavigate) {
    if (!user) {
      return (
        <>
          <Link to="/login" className={linkClasses} onClick={onNavigate}>
            Login
          </Link>
          <Link to="/register" className={linkClasses} onClick={onNavigate}>
            Register
          </Link>
        </>
      );
    }

    if (user.role === 'citizen') {
      return (
        <>
          <Link to="/complaints/my" className={linkClasses} onClick={onNavigate}>
            My Complaints
          </Link>
          <Link to="/complaints/new" className={linkClasses} onClick={onNavigate}>
            New Complaint
          </Link>
          <Button size="sm" variant="outline" onClick={handleLogout}>
            Logout
          </Button>
        </>
      );
    }

    // officer or admin
    return (
      <>
        <Link to="/dashboard" className={linkClasses} onClick={onNavigate}>
          Dashboard
        </Link>
        <Button size="sm" variant="outline" onClick={handleLogout}>
          Logout
        </Button>
      </>
    );
  }

  return (
    <nav className="bg-surface border-b border-border sticky top-0 z-10 px-6 py-4 flex items-center justify-between">
      <Link to="/" className="font-display font-bold text-primary text-xl">
        CivicResolve
      </Link>

      <div className="hidden md:flex items-center gap-6">{renderLinks()}</div>

      <button
        type="button"
        className="md:hidden text-ink focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 rounded-card p-1"
        onClick={() => setMenuOpen((prev) => !prev)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close menu' : 'Open menu'}
      >
        <HamburgerIcon open={menuOpen} />
      </button>

      {menuOpen && (
        <div className="md:hidden absolute top-full left-0 w-full bg-surface border-b border-border px-6 py-4 flex flex-col gap-4">
          {renderLinks(() => setMenuOpen(false))}
        </div>
      )}
    </nav>
  );
}