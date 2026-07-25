import React, { useState, useEffect } from 'react';
import DashboardLayout from '../components/layout/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useComplaints } from '../context/ComplaintsContext';
import ComplaintRow from '../components/ComplaintRow';
import Button from '../components/ui/Button';
import ReassignModal from '../components/ReassignModal';

export default function OfficerDashboard() {
  const { user } = useAuth();
  const { fetchDashboardComplaints, updateComplaintStatus } = useComplaints();

  const [complaintsList, setComplaintsList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [reassignComplaintData, setReassignComplaintData] = useState(null);

  const loadComplaints = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDashboardComplaints();
      setComplaintsList(data.complaints || []);
    } catch (err) {
      setError(
        err?.response?.data?.error?.message ||
          err?.message ||
          'Failed to load dashboard complaints. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      loadComplaints();
    }
  }, [user]);

  if (!user) {
    return null;
  }

  const isAdmin = user.role === 'admin';
  const headingText = isAdmin ? 'All Municipal Reports' : 'My Assigned Complaints';

  const counts = {
    submitted: 0,
    acknowledged: 0,
    in_progress: 0,
    resolved: 0,
  };

  complaintsList.forEach((c) => {
    if (counts.hasOwnProperty(c.status)) {
      counts[c.status]++;
    }
  });

  const handleStatusChange = async (id, newStatus) => {
    const previousList = [...complaintsList];
    setComplaintsList((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
    );
    try {
      await updateComplaintStatus(id, newStatus);
    } catch (err) {
      alert(
        err?.response?.data?.error?.message ||
          err?.message ||
          'Failed to update complaint status. Reverting change.'
      );
      setComplaintsList(previousList);
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-8">
        <div>
          <h1 className="font-display-md text-headline-lg md:text-display-md font-bold text-primary">
            {headingText}
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Real-time status management and departmental triage portal.
          </p>
        </div>

        {/* Stats Bento Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Submitted */}
          <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider">
                Submitted
              </span>
              <div className="w-9 h-9 rounded-xl bg-surface-container-high text-on-surface-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-xl">send</span>
              </div>
            </div>
            <span className="font-display-md text-3xl font-bold text-primary mt-4">
              {counts.submitted}
            </span>
          </div>

          {/* Acknowledged */}
          <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider">
                Acknowledged
              </span>
              <div className="w-9 h-9 rounded-xl bg-primary-fixed text-on-primary-fixed-variant flex items-center justify-center">
                <span className="material-symbols-outlined text-xl">mark_email_read</span>
              </div>
            </div>
            <span className="font-display-md text-3xl font-bold text-primary mt-4">
              {counts.acknowledged}
            </span>
          </div>

          {/* In Progress */}
          <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider">
                In Progress
              </span>
              <div className="w-9 h-9 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center">
                <span className="material-symbols-outlined text-xl">engineering</span>
              </div>
            </div>
            <span className="font-display-md text-3xl font-bold text-primary mt-4">
              {counts.in_progress}
            </span>
          </div>

          {/* Resolved */}
          <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col justify-between shadow-sm">
            <div className="flex items-center justify-between">
              <span className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider">
                Resolved
              </span>
              <div className="w-9 h-9 rounded-xl bg-secondary text-on-secondary flex items-center justify-center">
                <span className="material-symbols-outlined text-xl">task_alt</span>
              </div>
            </div>
            <span className="font-display-md text-3xl font-bold text-primary mt-4">
              {counts.resolved}
            </span>
          </div>
        </div>

        {/* Complaints List */}
        <div>
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-outline-variant/30">
              <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
              <p className="mt-4 font-body-sm text-on-surface-variant">
                Fetching municipal reports...
              </p>
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center rounded-3xl border border-error/20 bg-error-container/20 p-10 text-center">
              <span className="material-symbols-outlined text-error text-3xl mb-2">warning</span>
              <p className="font-body-sm text-error font-medium">{error}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={loadComplaints}
              >
                Try Again
              </Button>
            </div>
          ) : complaintsList.length === 0 ? (
            <div className="bg-white border border-outline-variant/40 rounded-3xl p-12 text-center text-on-surface-variant">
              <span className="material-symbols-outlined text-4xl text-on-surface-variant/40 mb-2">
                fact_check
              </span>
              <p className="font-headline-md text-base text-primary">No complaints found</p>
              <p className="font-body-sm text-xs text-on-surface-variant/70 mt-1">
                No active complaints match your current dashboard assignment view.
              </p>
            </div>
          ) : (
            complaintsList.map((complaint) => (
              <ComplaintRow
                key={complaint.id}
                complaint={complaint}
                onStatusChange={handleStatusChange}
                onReassign={
                  isAdmin ? () => setReassignComplaintData(complaint) : undefined
                }
              />
            ))
          )}
        </div>
      </div>

      {reassignComplaintData && (
        <ReassignModal
          complaint={reassignComplaintData}
          isOpen={!!reassignComplaintData}
          onClose={() => setReassignComplaintData(null)}
          onReassign={loadComplaints}
        />
      )}
    </DashboardLayout>
  );
}

