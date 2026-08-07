import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import ProfileModal from '../ProfileModal';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  function handleLogout() {
    logout();
    setMenuOpen(false);
    navigate('/');
  }

  const isLinkActive = (path) => location.pathname === path;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 glass-nav border-b border-outline-variant/30">
      <nav className="flex justify-between items-center px-margin-mobile md:px-margin-desktop w-full max-w-container-max mx-auto h-20">
        {/* Brand Logo */}
        <div className="flex items-center gap-8 md:gap-12">
          <Link
            to="/"
            className="font-display-md text-headline-lg md:text-display-md font-bold text-primary tracking-tighter flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-primary text-3xl">location_city</span>
            CivicResolve
          </Link>

          {/* Desktop Navigation Links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/"
              className={`font-label-bold text-label-bold transition-colors relative py-1 ${
                isLinkActive('/')
                  ? 'text-primary after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-primary'
                  : 'text-on-surface-variant hover:text-primary'
              }`}
            >
              Home
            </Link>

            {user && user.role === 'citizen' && (
              <Link
                to="/complaints/my"
                className={`font-label-bold text-label-bold transition-colors relative py-1 ${
                  isLinkActive('/complaints/my')
                    ? 'text-primary after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-primary'
                    : 'text-on-surface-variant hover:text-primary'
                }`}
              >
                My Complaints
              </Link>
            )}

            {user && (user.role === 'officer' || user.role === 'admin') && (
              <>
                <Link
                  to="/dashboard"
                  className={`font-label-bold text-label-bold transition-colors relative py-1 ${
                    isLinkActive('/dashboard')
                      ? 'text-primary after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-primary'
                      : 'text-on-surface-variant hover:text-primary'
                  }`}
                >
                  Dashboard
                </Link>

                {user.role === 'admin' && (
                  <>
                    <Link
                      to="/analytics"
                      className={`font-label-bold text-label-bold transition-colors relative py-1 ${
                        isLinkActive('/analytics')
                          ? 'text-primary after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-primary'
                          : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      Analytics
                    </Link>
                    <Link
                      to="/users"
                      className={`font-label-bold text-label-bold transition-colors relative py-1 ${
                        isLinkActive('/users')
                          ? 'text-primary after:content-[""] after:absolute after:bottom-0 after:left-0 after:w-full after:h-0.5 after:bg-primary'
                          : 'text-on-surface-variant hover:text-primary'
                      }`}
                    >
                      Manage Users
                    </Link>
                  </>
                )}
              </>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-6">
          {user ? (
            <div className="flex items-center gap-4">
              <button
                type="button"
                onClick={() => setShowProfile(true)}
                className="font-label-bold text-xs text-on-surface-variant bg-surface-container-high hover:bg-surface-container-highest px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-outline-variant/40 transition cursor-pointer"
              >
                <span className="material-symbols-outlined text-sm text-primary">account_circle</span>
                {user.fullName || user.email} ({user.role})
              </button>
              <Button size="sm" variant="outline" onClick={handleLogout}>
                Sign Out
              </Button>
            </div>
          ) : (
            <Link to="/login" className="text-on-surface-variant hover:text-primary font-label-bold text-label-bold transition-colors">
              Sign In
            </Link>
          )}

          <Link to={user ? '/complaints/new' : '/register'}>
            <button className="bg-primary text-on-primary px-6 py-3 rounded-xl font-label-bold text-label-bold hover:shadow-lg hover:shadow-primary/20 active:scale-95 transition-all flex items-center gap-2">
              <span className="material-symbols-outlined text-xl">add_a_photo</span>
              Report an Issue
            </button>
          </Link>
        </div>

        {/* Mobile Hamburger Toggle */}
        <button
          type="button"
          className="md:hidden text-primary focus:outline-none p-2 rounded-xl hover:bg-surface-container-high/50"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
        >
          <span className="material-symbols-outlined text-2xl">
            {menuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </nav>

      {/* Mobile Menu Drawer */}
      {menuOpen && (
        <div className="md:hidden bg-surface-bright/95 backdrop-blur-xl border-b border-outline-variant/30 px-6 py-6 flex flex-col gap-4 shadow-xl">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="font-label-bold text-on-surface-variant hover:text-primary py-2 border-b border-outline-variant/20"
          >
            Home
          </Link>

          {user && user.role === 'citizen' && (
            <Link
              to="/complaints/my"
              onClick={() => setMenuOpen(false)}
              className="font-label-bold text-on-surface-variant hover:text-primary py-2 border-b border-outline-variant/20"
            >
              My Complaints
            </Link>
          )}

          {user && (user.role === 'officer' || user.role === 'admin') && (
            <>
              <Link
                to="/dashboard"
                onClick={() => setMenuOpen(false)}
                className="font-label-bold text-on-surface-variant hover:text-primary py-2 border-b border-outline-variant/20"
              >
                Dashboard
              </Link>
              {user.role === 'admin' && (
                <>
                  <Link
                    to="/analytics"
                    onClick={() => setMenuOpen(false)}
                    className="font-label-bold text-on-surface-variant hover:text-primary py-2 border-b border-outline-variant/20"
                  >
                    Analytics
                  </Link>
                  <Link
                    to="/users"
                    onClick={() => setMenuOpen(false)}
                    className="font-label-bold text-on-surface-variant hover:text-primary py-2 border-b border-outline-variant/20"
                  >
                    Manage Users
                  </Link>
                </>
              )}
            </>
          )}

          <div className="pt-2 flex flex-col gap-3">
            {user ? (
              <>
                <div className="font-label-bold text-xs text-on-surface-variant bg-surface-container-high px-4 py-2.5 rounded-xl">
                  Logged in as: {user.fullName || user.email} ({user.role})
                </div>
                <Button size="md" variant="outline" onClick={handleLogout} className="w-full">
                  Sign Out
                </Button>
              </>
            ) : (
              <Link to="/login" onClick={() => setMenuOpen(false)} className="w-full">
                <Button size="md" variant="outline" className="w-full">
                  Sign In
                </Button>
              </Link>
            )}

            <Link to={user ? '/complaints/new' : '/register'} onClick={() => setMenuOpen(false)} className="w-full">
              <button className="w-full bg-primary text-on-primary px-6 py-3.5 rounded-xl font-label-bold text-label-bold flex items-center justify-center gap-2">
                <span className="material-symbols-outlined text-xl">add_a_photo</span>
                Report an Issue
              </button>
            </Link>
          </div>
        </div>
      )}
      <ProfileModal user={user} isOpen={showProfile} onClose={() => setShowProfile(false)} />
    </header>
  );
}