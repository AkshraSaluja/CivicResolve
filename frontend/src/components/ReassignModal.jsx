import React, { useState, useEffect } from 'react';
import Button from './ui/Button';
import { useComplaints } from '../context/ComplaintsContext';
import { fetchAllUsers } from '../services/authService';

export default function ReassignModal({ complaint, isOpen, onClose, onReassign }) {
  if (!isOpen || !complaint) return null;

  const { reassignComplaint } = useComplaints();
  const [officers, setOfficers] = useState([]);
  const [selectedOfficerId, setSelectedOfficerId] = useState(complaint.assignedTo || '');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadOfficers() {
      try {
        const res = await fetchAllUsers();
        const officerList = (res.users || []).filter((u) => u.role === 'officer');
        setOfficers(officerList);
        if (!selectedOfficerId && officerList.length > 0) {
          setSelectedOfficerId(officerList[0].id);
        }
      } catch (err) {
        console.error('Failed to fetch officers for reassignment:', err);
      } finally {
        setLoading(false);
      }
    }
    loadOfficers();
  }, [complaint]);

  const handleReassign = async () => {
    try {
      await reassignComplaint(complaint.id, selectedOfficerId || null);
      if (onReassign) {
        onReassign();
      }
      onClose();
    } catch (error) {
      console.error('Failed to reassign complaint:', error);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/40 backdrop-blur-sm p-4 animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-surface-bright border border-outline-variant/40 rounded-[32px] p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
              <span className="material-symbols-outlined text-2xl">person_add</span>
            </div>
            <h2 className="font-headline-md text-lg font-bold text-primary">
              Reassign Complaint
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-on-surface-variant hover:text-primary p-1 rounded-lg"
          >
            <span className="material-symbols-outlined text-xl">close</span>
          </button>
        </div>

        <p className="font-body-sm text-sm text-on-surface-variant mb-6">
          Reassigning issue: <span className="font-label-bold text-primary">"{complaint.title || complaint.category}"</span>
        </p>

        <div className="mb-8">
          <label htmlFor="officer-select" className="block font-label-bold text-xs text-on-surface mb-2 uppercase tracking-wider">
            Target Departmental Officer
          </label>
          {loading ? (
            <div className="p-3 text-xs text-on-surface-variant flex items-center gap-2">
              <span className="material-symbols-outlined animate-spin text-sm">sync</span>
              Loading officers...
            </div>
          ) : officers.length === 0 ? (
            <div className="p-3 bg-amber-500/10 text-amber-800 dark:text-amber-300 text-xs rounded-xl border border-amber-500/20">
              No registered municipal officers found. Please approve an officer application first.
            </div>
          ) : (
            <div className="relative">
              <select
                id="officer-select"
                value={selectedOfficerId}
                onChange={(e) => setSelectedOfficerId(e.target.value)}
                className="w-full font-body-md text-sm bg-surface-container-high/60 text-on-surface border border-outline-variant rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer pr-10"
              >
                {officers.map((officer) => (
                  <option key={officer.id} value={officer.id}>
                    {officer.fullName || officer.full_name} ({officer.department || 'General Services'})
                  </option>
                ))}
              </select>
              <span className="material-symbols-outlined text-lg text-on-surface-variant absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none">
                expand_more
              </span>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-4 border-t border-outline-variant/30">
          <Button variant="outline" size="md" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={handleReassign}
            disabled={loading || officers.length === 0}
          >
            Confirm Reassign
          </Button>
        </div>
      </div>
    </div>
  );
}
