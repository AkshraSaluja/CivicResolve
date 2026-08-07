import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import {
  fetchAllUsers,
  fetchPendingOfficers,
  approveOfficer,
  rejectOfficer,
  updateUserStatus
} from '../services/authService';

function RoleBadge({ role }) {
  const styles = {
    citizen: 'bg-blue-500/10 text-blue-700 dark:text-blue-300 border-blue-500/20',
    officer: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/20 font-bold',
    admin: 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/20 font-bold shadow-sm',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-label-caps border uppercase ${
        styles[role] || 'bg-surface-container text-on-surface'
      }`}
    >
      {role}
    </span>
  );
}

function StatusBadge({ status }) {
  const styles = {
    approved: 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/30',
    pending: 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30 animate-pulse',
    rejected: 'bg-rose-500/10 text-rose-700 dark:text-rose-300 border-rose-500/30',
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-label-caps border uppercase ${
        styles[status] || 'bg-surface-container text-on-surface'
      }`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${
        status === 'approved' ? 'bg-emerald-500' : status === 'pending' ? 'bg-amber-500' : 'bg-rose-500'
      }`} />
      {status}
    </span>
  );
}

export default function UserManagement() {
  const [users, setUsers] = useState([]);
  const [pendingOfficers, setPendingOfficers] = useState([]);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });

  const loadData = async () => {
    setLoading(true);
    try {
      const [usersRes, pendingRes] = await Promise.all([
        fetchAllUsers(),
        fetchPendingOfficers()
      ]);
      setUsers(usersRes.users || []);
      setPendingOfficers(pendingRes.officers || []);
    } catch (err) {
      console.error('Failed to load users:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleApprove = async (userId) => {
    try {
      const res = await approveOfficer(userId);
      setActionMessage({ type: 'success', text: res.message || 'Officer approved successfully' });
      await loadData();
    } catch (err) {
      setActionMessage({ type: 'error', text: err?.response?.data?.error?.message || 'Failed to approve officer' });
    }
  };

  const handleReject = async (userId) => {
    try {
      const res = await rejectOfficer(userId);
      setActionMessage({ type: 'success', text: res.message || 'Officer request rejected' });
      await loadData();
    } catch (err) {
      setActionMessage({ type: 'error', text: err?.response?.data?.error?.message || 'Failed to reject officer' });
    }
  };

  const handleStatusChange = async (userId, newStatus) => {
    try {
      await updateUserStatus(userId, newStatus);
      setActionMessage({ type: 'success', text: `User status updated to ${newStatus}` });
      await loadData();
    } catch (err) {
      setActionMessage({ type: 'error', text: 'Failed to update user status' });
    }
  };

  const filteredUsers = users.filter((user) => {
    const query = search.toLowerCase();
    const matchesName = (user.fullName || user.full_name || '').toLowerCase().includes(query);
    const matchesEmail = (user.email || '').toLowerCase().includes(query);
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    const matchesStatus = statusFilter === 'all' || user.status === statusFilter;
    return (matchesName || matchesEmail) && matchesRole && matchesStatus;
  });

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-display-md text-headline-lg md:text-display-md font-bold text-primary">
            Manage Users &amp; Officers
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Review pending officer requests, manage municipal roles, and configure system permissions.
          </p>
        </div>

        {actionMessage.text && (
          <div className={`p-4 rounded-2xl border flex items-center justify-between font-body-sm text-sm ${
            actionMessage.type === 'success'
              ? 'bg-emerald-500/10 text-emerald-800 dark:text-emerald-200 border-emerald-500/30'
              : 'bg-rose-500/10 text-rose-800 dark:text-rose-200 border-rose-500/30'
          }`}>
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined">
                {actionMessage.type === 'success' ? 'check_circle' : 'error'}
              </span>
              <span>{actionMessage.text}</span>
            </div>
            <button onClick={() => setActionMessage({ type: '', text: '' })} className="hover:opacity-70">
              <span className="material-symbols-outlined text-sm">close</span>
            </button>
          </div>
        )}

        {/* Pending Officer Approval Banner */}
        {pendingOfficers.length > 0 && (
          <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 border border-amber-500/30 rounded-[28px] p-6 md:p-8 shadow-lg space-y-4">
            <div className="flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-amber-500/20 rounded-2xl flex items-center justify-center text-amber-600">
                  <span className="material-symbols-outlined text-2xl">pending_actions</span>
                </div>
                <div>
                  <h2 className="font-display-md text-lg font-bold text-amber-900 dark:text-amber-200">
                    Pending Officer Approvals ({pendingOfficers.length})
                  </h2>
                  <p className="font-body-xs text-xs text-amber-700 dark:text-amber-400">
                    Review and authorize new officer accounts to grant municipal access.
                  </p>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {pendingOfficers.map((officer) => (
                <div key={officer.id} className="bg-surface-bright border border-amber-500/20 rounded-2xl p-4 shadow-sm flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex justify-between items-start">
                      <h3 className="font-label-bold text-on-surface text-base">
                        {officer.fullName || officer.full_name}
                      </h3>
                      <span className="text-xs bg-amber-500/20 text-amber-800 dark:text-amber-300 font-label-caps px-2.5 py-1 rounded-full">
                        {officer.department ? `${officer.department} Dept` : 'General Officer'}
                      </span>
                    </div>
                    <p className="font-body-xs text-xs text-on-surface-variant mt-0.5">{officer.email}</p>
                    {officer.phone && (
                      <p className="font-body-xs text-xs text-on-surface-variant/70 mt-1 flex items-center gap-1">
                        <span className="material-symbols-outlined text-xs">call</span>
                        {officer.phone}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2 border-t border-outline-variant/20 pt-3">
                    <Button
                      size="sm"
                      variant="primary"
                      className="w-1/2 bg-emerald-600 hover:bg-emerald-700 text-white"
                      onClick={() => handleApprove(officer.id)}
                    >
                      <span className="material-symbols-outlined text-base">check</span>
                      Approve
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      className="w-1/2 border-rose-500/40 text-rose-600 hover:bg-rose-500/10"
                      onClick={() => handleReject(officer.id)}
                    >
                      <span className="material-symbols-outlined text-base">close</span>
                      Reject
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Filter Controls & Search */}
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center justify-between">
          <div className="max-w-md w-full">
            <Input
              icon="search"
              placeholder="Search users by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-3">
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="bg-surface-container-high/60 border border-outline-variant/50 rounded-xl px-3 py-2 text-sm font-label-bold text-on-surface focus:outline-none"
            >
              <option value="all">All Roles</option>
              <option value="citizen">Citizens</option>
              <option value="officer">Officers</option>
              <option value="admin">Admins</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-surface-container-high/60 border border-outline-variant/50 rounded-xl px-3 py-2 text-sm font-label-bold text-on-surface focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="approved">Approved</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>

        {/* Loading / Users Table */}
        {loading ? (
          <div className="py-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl animate-spin text-primary mb-2">
              sync
            </span>
            <p className="text-sm font-label-bold">Loading user database...</p>
          </div>
        ) : filteredUsers.length === 0 ? (
          <div className="bg-surface-bright border border-outline-variant/40 rounded-3xl p-12 text-center text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
              person_search
            </span>
            <p className="font-headline-md text-base text-primary">No matching user accounts</p>
            <p className="font-body-sm text-xs text-on-surface-variant/70 mt-1">
              Adjust your search keywords or filter criteria.
            </p>
          </div>
        ) : (
          <div className="overflow-hidden bg-surface-bright border border-outline-variant/40 rounded-3xl shadow-sm">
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
                    Role
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-label-caps text-on-surface-variant uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-label-caps text-on-surface-variant uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-outline-variant/20 font-body-sm text-sm text-on-surface">
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="hover:bg-surface-container-low/50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap font-label-bold text-primary">
                      {user.fullName || user.full_name}
                      {user.department && (
                        <span className="block text-xs text-on-surface-variant font-normal">
                          Dept: {user.department}
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-on-surface-variant">
                      {user.email}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <RoleBadge role={user.role} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={user.status || 'approved'} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {user.role === 'admin' ? (
                        <span className="text-xs text-on-surface-variant/50 italic">System Admin</span>
                      ) : (
                        <select
                          value={user.status || 'approved'}
                          onChange={(e) => handleStatusChange(user.id, e.target.value)}
                          className="bg-surface-container border border-outline-variant/40 rounded-lg px-2.5 py-1 text-xs font-label-bold text-on-surface focus:outline-none"
                        >
                          <option value="approved">Approved</option>
                          <option value="pending">Pending</option>
                          <option value="rejected">Rejected</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
