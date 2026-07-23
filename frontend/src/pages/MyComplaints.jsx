import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Card, Badge } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useComplaints } from '../context/ComplaintsContext';

const FILTERS = ['All', 'Submitted', 'Acknowledged', 'In Progress', 'Resolved'];

const FILTER_TO_STATUS = {
  All: null,
  Submitted: 'submitted',
  Acknowledged: 'acknowledged',
  'In Progress': 'in_progress',
  Resolved: 'resolved',
};

function formatDate(isoString) {
  if (!isoString) return '';
  return new Date(isoString).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

function getImageUrl(url) {
  if (!url) return '';
  if (
    url.startsWith('http://') ||
    url.startsWith('https://') ||
    url.startsWith('data:')
  ) {
    return url;
  }
  const apiBase =
    import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';
  const backendHost = apiBase.endsWith('/api') ? apiBase.slice(0, -4) : apiBase;
  return `${backendHost}${url}`;
}

function EmptyState({ hasFilter }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-[32px] border border-outline-variant/40 bg-white p-12 text-center shadow-sm">
      <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center text-on-surface-variant mb-4">
        <span className="material-symbols-outlined text-[32px]">find_in_page</span>
      </div>
      <h3 className="font-headline-md text-headline-md text-primary mb-2">
        {hasFilter ? 'No matching reports' : 'No reports created yet'}
      </h3>
      <p className="font-body-sm text-on-surface-variant max-w-sm">
        {hasFilter
          ? 'Try switching to a different status filter or create a new issue report.'
          : 'Snap a photo of an issue around your neighborhood to submit your first report.'}
      </p>
      {!hasFilter && (
        <Link to="/complaints/new" className="mt-6">
          <Button variant="primary" size="md">
            Report an Issue
          </Button>
        </Link>
      )}
    </div>
  );
}

export default function MyComplaints() {
  const { fetchMyComplaints } = useComplaints();
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeFilter, setActiveFilter] = useState('All');

  const loadComplaints = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyComplaints();
      setComplaints(data.complaints || []);
    } catch (err) {
      setError(
        err?.response?.data?.error?.message ||
          err?.message ||
          'Failed to load your complaints. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaints();
  }, []);

  const filteredComplaints = useMemo(() => {
    const status = FILTER_TO_STATUS[activeFilter];
    if (!status) return complaints;
    return complaints.filter((complaint) => complaint.status === status);
  }, [complaints, activeFilter]);

  return (
    <div className="max-w-4xl mx-auto px-margin-mobile md:px-margin-desktop py-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="font-display-md text-headline-lg md:text-display-md font-bold text-primary">
            My Submitted Reports
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-1">
            Track live resolution progress for issues submitted in your area.
          </p>
        </div>

        <Link to="/complaints/new" className="shrink-0">
          <Button variant="primary" size="md" icon={<span className="material-symbols-outlined text-lg">add_a_photo</span>}>
            New Report
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-6 no-scrollbar">
        {FILTERS.map((filter) => {
          const isActive = filter === activeFilter;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-2 rounded-xl text-xs font-label-bold transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-primary text-on-primary shadow-md'
                  : 'bg-white border border-outline-variant/50 text-on-surface-variant hover:bg-surface-container-low'
              }`}
            >
              {filter}
            </button>
          );
        })}
      </div>

      {/* Complaints Grid/List */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 bg-white rounded-[32px] border border-outline-variant/30">
            <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
            <p className="mt-4 font-body-sm text-on-surface-variant">
              Fetching your reports...
            </p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center rounded-[32px] border border-error/20 bg-error-container/20 p-10 text-center">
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
        ) : filteredComplaints.length === 0 ? (
          <EmptyState hasFilter={activeFilter !== 'All'} />
        ) : (
          filteredComplaints.map((complaint) => (
            <Link key={complaint.id} to={`/complaints/${complaint.id}`} className="block group">
              <div className="bg-white border border-outline-variant/40 rounded-3xl p-5 bento-card flex flex-col sm:flex-row items-start sm:items-center gap-5 shadow-sm group-hover:border-primary/40">
                {complaint.photoUrl || complaint.imageUrl ? (
                  <img
                    src={getImageUrl(complaint.photoUrl || complaint.imageUrl)}
                    alt={complaint.title || complaint.category}
                    className="h-24 w-full sm:w-28 shrink-0 rounded-2xl object-cover"
                  />
                ) : (
                  <div className="h-24 w-full sm:w-28 shrink-0 rounded-2xl bg-surface-container-high flex flex-col items-center justify-center text-on-surface-variant/60">
                    <span className="material-symbols-outlined text-2xl">image_not_supported</span>
                    <span className="text-[10px] font-label-bold mt-1">No Image</span>
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-3 mb-1">
                    <h3 className="truncate font-headline-md text-base font-semibold text-primary group-hover:text-secondary transition-colors">
                      {complaint.title || complaint.category}
                    </h3>
                    <span className="text-xs font-body-sm text-on-surface-variant/60 shrink-0">
                      {formatDate(complaint.createdAt)}
                    </span>
                  </div>

                  <p className="line-clamp-2 font-body-sm text-sm text-on-surface-variant leading-relaxed">
                    {complaint.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <Badge status={complaint.status} />
                    <Badge priority={complaint.priority} />
                    {complaint.locationAddress && (
                      <span className="inline-flex items-center gap-1 text-xs font-body-sm text-on-surface-variant/70">
                        <span className="material-symbols-outlined text-sm">location_on</span>
                        <span className="truncate max-w-[200px]">{complaint.locationAddress}</span>
                      </span>
                    )}
                  </div>
                </div>

                <div className="self-end sm:self-center shrink-0 text-on-surface-variant/40 group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined text-2xl">arrow_forward_ios</span>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
}