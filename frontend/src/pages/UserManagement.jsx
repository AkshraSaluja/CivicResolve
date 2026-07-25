import React, { useState } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Input from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { mockUsers } from '../lib/mockData';

function RoleBadge({ role }) {
  const styles = {
    citizen: 'bg-surface-container-high text-on-surface-variant border border-outline-variant/30',
    officer: 'bg-secondary-container text-on-secondary-container font-label-bold',
    admin: 'bg-primary text-on-primary font-label-bold shadow-sm',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-label-caps tracking-wider uppercase ${
        styles[role] || 'bg-surface-container text-on-surface'
      }`}
    >
      {role ? role : 'User'}
    </span>
  );
}

function ToggleSwitch({ active, onToggle }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 ${
        active ? 'bg-primary' : 'bg-outline-variant'
      }`}
    >
      <span
        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-md ring-0 transition duration-200 ease-in-out ${
          active ? 'translate-x-5' : 'translate-x-0'
        }`}
      />
    </button>
  );
}

export default function UserManagement() {
  const [users] = useState(() => [...mockUsers]);
  const [search, setSearch] = useState('');
  const [activeStates, setActiveStates] = useState(() => {
    const initial = {};
    mockUsers.forEach((u) => {
      initial[u.id] = true;
    });
    return initial;
  });

  const handleToggle = (userId) => {
    setActiveStates((prev) => ({
      ...prev,
      [userId]: !prev[userId],
    }));
  };

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();
    const matchesName = user.full_name?.toLowerCase().includes(query);
    const matchesEmail = user.email?.toLowerCase().includes(query);
    return matchesName || matchesEmail;
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-display-md text-headline-lg md:text-display-md font-bold text-primary">
            Manage Users &amp; Officers
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Search, edit permissions, and configure access roles for municipal personnel.
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-md">
          <Input
            icon="search"
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Empty State */}
        {filteredUsers.length === 0 ? (
          <div className="bg-white border border-outline-variant/40 rounded-3xl p-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
              person_search
            </span>
            <p className="font-headline-md text-base text-primary">No users found</p>
            <p className="font-body-sm text-xs text-on-surface-variant/70 mt-1">
              No registered user accounts match your search input.
            </p>
          </div>
        ) : (
          <>
            {/* Desktop Table View */}
            <div className="hidden sm:block overflow-hidden bg-white border border-outline-variant/40 rounded-3xl shadow-sm">
              <table className="min-w-full divide-y divide-outline-variant/30">
                <thead className="bg-surface-container-low">
                  <tr>
                    <th className="px-6 py-4 text-left text-xs font-label-caps text-on-surface-variant uppercase tracking-wider">
                      User Name
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-label-caps text-on-surface-variant uppercase tracking-wider">
                      Email Address
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-label-caps text-on-surface-variant uppercase tracking-wider">
                      Assigned Role
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-label-caps text-on-surface-variant uppercase tracking-wider">
                      Contact Phone
                    </th>
                    <th className="px-6 py-4 text-left text-xs font-label-caps text-on-surface-variant uppercase tracking-wider">
                      Access Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline-variant/20 font-body-sm text-sm text-on-surface">
                  {filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-surface-container-low/50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap font-label-bold text-primary">
                        {user.full_name}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-on-surface-variant">
                        {user.email}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <RoleBadge role={user.role} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-on-surface-variant">
                        {user.phone || '—'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <ToggleSwitch
                          active={activeStates[user.id] ?? true}
                          onToggle={() => handleToggle(user.id)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile Cards View */}
            <div className="block sm:hidden space-y-4">
              {filteredUsers.map((user) => (
                <div key={user.id} className="bg-white border border-outline-variant/40 rounded-2xl p-5 shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-label-bold text-primary text-base">
                        {user.full_name}
                      </h3>
                      <p className="font-body-sm text-xs text-on-surface-variant mt-0.5">
                        {user.email}
                      </p>
                    </div>
                    <RoleBadge role={user.role} />
                  </div>
                  <div className="flex justify-between items-center border-t border-outline-variant/20 pt-3 text-xs font-body-sm">
                    <div>
                      <span className="text-on-surface-variant/60 block font-label-caps">Phone</span>
                      <span className="text-on-surface font-medium mt-0.5 block">{user.phone || '—'}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-on-surface-variant/60 block font-label-caps mb-1">Status</span>
                      <ToggleSwitch
                        active={activeStates[user.id] ?? true}
                        onToggle={() => handleToggle(user.id)}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

