import React from 'react';
import Button from './ui/Button';

function formatDate(isoString) {
  if (!isoString) return '—';
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function ProfileModal({ user, isOpen, onClose }) {
  if (!isOpen || !user) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-bright border border-outline-variant/40 rounded-[32px] p-8 shadow-2xl space-y-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">account_circle</span>
            </div>
            <div>
              <h2 className="font-headline-md text-lg font-bold text-primary">
                User Profile
              </h2>
              <span className="font-label-caps text-xs text-on-surface-variant/70 uppercase">
                {user.role} Account
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-on-surface-variant hover:text-primary p-1.5 rounded-xl hover:bg-surface-container-high transition"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <div className="space-y-4 bg-surface-container-low/60 p-5 rounded-2xl border border-outline-variant/30 text-sm font-body-sm">
          <div>
            <span className="text-xs font-label-caps text-on-surface-variant/70 uppercase block">Full Name</span>
            <span className="font-label-bold text-on-surface text-base">{user.fullName || user.full_name}</span>
          </div>

          <div>
            <span className="text-xs font-label-caps text-on-surface-variant/70 uppercase block">Email Address</span>
            <span className="font-medium text-on-surface">{user.email}</span>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <span className="text-xs font-label-caps text-on-surface-variant/70 uppercase block">Role</span>
              <span className="inline-block px-2.5 py-0.5 mt-0.5 rounded-full text-xs font-label-bold uppercase bg-primary/10 text-primary border border-primary/20">
                {user.role}
              </span>
            </div>

            <div>
              <span className="text-xs font-label-caps text-on-surface-variant/70 uppercase block">Account Status</span>
              <span className="inline-block px-2.5 py-0.5 mt-0.5 rounded-full text-xs font-label-bold uppercase bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                {user.status || 'approved'}
              </span>
            </div>
          </div>

          {user.department && (
            <div>
              <span className="text-xs font-label-caps text-on-surface-variant/70 uppercase block">Assigned Department</span>
              <span className="font-medium text-on-surface">{user.department}</span>
            </div>
          )}

          <div>
            <span className="text-xs font-label-caps text-on-surface-variant/70 uppercase block">Phone Number</span>
            <span className="font-medium text-on-surface">{user.phone || 'Not provided'}</span>
          </div>

          <div>
            <span className="text-xs font-label-caps text-on-surface-variant/70 uppercase block">Member Since</span>
            <span className="font-medium text-on-surface">{formatDate(user.createdAt)}</span>
          </div>
        </div>

        <div className="flex justify-end">
          <Button variant="primary" size="md" onClick={onClose} className="w-full">
            Close Profile
          </Button>
        </div>
      </div>
    </div>
  );
}
