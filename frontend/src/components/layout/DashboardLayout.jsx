import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function DashboardLayout({ children }) {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const links = [
    { name: 'Dashboard', path: '/dashboard', icon: 'dashboard' },
    ...(isAdmin
      ? [
          { name: 'Analytics Overview', path: '/analytics', icon: 'bar_chart' },
          { name: 'User Management', path: '/users', icon: 'manage_accounts' },
        ]
      : []),
  ];

  const getLinkClass = ({ isActive }) =>
    `flex items-center gap-3 px-4 py-3 text-xs font-label-bold rounded-2xl transition-all ${
      isActive
        ? 'bg-primary text-on-primary shadow-md'
        : 'text-on-surface-variant hover:text-primary hover:bg-surface-container-high/60'
    }`;

  return (
    <div className="flex flex-col md:flex-row min-h-[calc(100vh-80px)] max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-8 gap-8">
      {/* Mobile Top Tab Bar */}
      <div className="block md:hidden bg-white border border-outline-variant/40 rounded-2xl p-2 shadow-sm">
        <nav className="flex gap-2 justify-around">
          {links.map((link) => (
            <NavLink key={link.path} to={link.path} className={getLinkClass}>
              <span className="material-symbols-outlined text-lg">{link.icon}</span>
              <span>{link.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* Desktop Left Sidebar */}
      <aside className="hidden md:block w-64 shrink-0">
        <div className="bg-white border border-outline-variant/40 rounded-[32px] p-6 shadow-sm sticky top-28">
          <div className="mb-6 px-2">
            <span className="font-label-caps text-[10px] text-on-surface-variant uppercase tracking-wider block">
              Control Center
            </span>
            <h2 className="font-headline-md text-lg font-bold text-primary mt-1">
              Municipal Portal
            </h2>
          </div>
          <nav className="flex flex-col gap-2">
            {links.map((link) => (
              <NavLink key={link.path} to={link.path} className={getLinkClass}>
                <span className="material-symbols-outlined text-xl">{link.icon}</span>
                <span>{link.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0">
        {children}
      </main>
    </div>
  );
}

