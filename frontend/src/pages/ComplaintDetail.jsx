import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Card, Badge } from '../components/ui/Card';
import Button from '../components/ui/Button';
import StatusTracker from '../components/StatusTracker';
import AiSuggestionBanner from '../components/AiSuggestionBanner';
import { useComplaints } from '../context/ComplaintsContext';

function formatDate(isoString) {
  if (!isoString) return '—';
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

function NotFoundState() {
  return (
    <div className="max-w-2xl mx-auto px-margin-mobile md:px-margin-desktop py-20 text-center">
      <div className="w-16 h-16 rounded-2xl bg-surface-container-high flex items-center justify-center text-on-surface-variant mx-auto mb-4">
        <span className="material-symbols-outlined text-[32px]">report_off</span>
      </div>
      <h1 className="font-display-md text-headline-lg font-bold text-primary">
        Report Not Found
      </h1>
      <p className="font-body-sm text-on-surface-variant mt-2 max-w-sm mx-auto">
        This civic report may have been archived or the specified link is invalid.
      </p>
      <Link to="/complaints/my">
        <Button variant="primary" size="md" className="mt-6">
          Back to My Reports
        </Button>
      </Link>
    </div>
  );
}

export default function ComplaintDetail() {
  const { id } = useParams();
  const { fetchComplaintById } = useComplaints();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); // null | 'not_found' | 'generic'

  const loadComplaint = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchComplaintById(id);
      setComplaint(data.complaint);
    } catch (err) {
      if (err?.response?.status === 404) {
        setError('not_found');
      } else {
        setError('generic');
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadComplaint();
  }, [id]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-28">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
        <p className="mt-4 font-body-sm text-on-surface-variant">
          Loading report details...
        </p>
      </div>
    );
  }

  if (error === 'not_found') {
    return <NotFoundState />;
  }

  if (error === 'generic') {
    return (
      <div className="max-w-2xl mx-auto px-margin-mobile md:px-margin-desktop py-20 text-center">
        <h1 className="font-display-md text-headline-lg font-bold text-primary">
          Something went wrong
        </h1>
        <p className="mt-2 font-body-sm text-on-surface-variant">
          We encountered an error loading this complaint. Please try again.
        </p>
        <Button variant="primary" size="md" className="mt-6" onClick={loadComplaint}>
          Try Again
        </Button>
      </div>
    );
  }

  if (!complaint) {
    return <NotFoundState />;
  }

  const address = complaint.locationAddress || complaint.location?.address;
  const lat =
    complaint.locationLat !== undefined && complaint.locationLat !== null
      ? complaint.locationLat
      : complaint.location?.lat;
  const lng =
    complaint.locationLng !== undefined && complaint.locationLng !== null
      ? complaint.locationLng
      : complaint.location?.lng;

  const locationLabel = address
    ? address
    : lat && lng
    ? `Coordinates: ${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`
    : 'No location metadata provided';

  const imageUrl = getImageUrl(complaint.photoUrl || complaint.imageUrl);

  return (
    <div className="max-w-4xl mx-auto px-margin-mobile md:px-margin-desktop py-12">
      <div className="mb-6 flex items-center justify-between">
        <Link
          to="/complaints/my"
          className="inline-flex items-center gap-1 font-label-bold text-xs text-on-surface-variant hover:text-primary transition-colors"
        >
          <span className="material-symbols-outlined text-base">arrow_back</span> Back to My Reports
        </Link>
        <span className="font-label-caps text-xs text-on-surface-variant/60">
          REPORT #{complaint.id?.slice?.(0, 8) || complaint.id}
        </span>
      </div>

      <div className="bg-white border border-outline-variant/40 rounded-[32px] overflow-hidden shadow-xl">
        {/* Photo Header */}
        {imageUrl ? (
          <div className="relative h-72 md:h-96 w-full bg-primary/10 overflow-hidden">
            <img
              src={imageUrl}
              alt={complaint.title || complaint.category}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
            <div className="absolute bottom-6 left-6 right-6 flex flex-wrap gap-2">
              <Badge status={complaint.status} />
              <Badge priority={complaint.priority} />
            </div>
          </div>
        ) : (
          <div className="p-8 bg-surface-container-low border-b border-outline-variant/30 flex items-center gap-4">
            <Badge status={complaint.status} />
            <Badge priority={complaint.priority} />
          </div>
        )}

        <div className="p-8 md:p-12 space-y-8">
          <div>
            <h1 className="font-display-md text-headline-lg md:text-display-md font-bold text-primary">
              {complaint.title || complaint.category}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-4 text-xs font-body-sm text-on-surface-variant/70">
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base">calendar_today</span>
                Reported {formatDate(complaint.createdAt)}
              </span>
              <span className="flex items-center gap-1">
                <span className="material-symbols-outlined text-base">update</span>
                Last Updated {formatDate(complaint.updatedAt)}
              </span>
            </div>
          </div>

          <AiSuggestionBanner complaint={complaint} />

          {/* Status Step Tracker */}
          <StatusTracker currentStatus={complaint.status} />

          {/* Resolution Evidence Section (if resolved with notes or image) */}
          {(complaint.resolutionImageUrl || complaint.resolutionNotes) && (
            <div className="p-6 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
              <h2 className="font-headline-md text-base font-semibold text-emerald-800 dark:text-emerald-300 mb-3 flex items-center gap-2">
                <span className="material-symbols-outlined text-xl text-emerald-600">task_alt</span>
                Resolution Details & Proof of Work
              </h2>
              {complaint.resolutionNotes && (
                <p className="font-body-md text-on-surface mb-4 leading-relaxed">
                  {complaint.resolutionNotes}
                </p>
              )}
              {complaint.resolutionImageUrl && (
                <div>
                  <p className="font-label-caps text-xs text-emerald-700 dark:text-emerald-400 mb-2">Resolution Photo</p>
                  <img
                    src={getImageUrl(complaint.resolutionImageUrl)}
                    alt="Resolution photo"
                    className="max-h-64 rounded-xl object-cover border border-emerald-500/30 shadow-md"
                  />
                </div>
              )}
            </div>
          )}

          {/* Description Section */}
          <div className="p-6 rounded-2xl bg-surface-container-low/50 border border-outline-variant/30">
            <h2 className="font-headline-md text-base font-semibold text-primary mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-xl text-secondary">description</span>
              Issue Details
            </h2>
            <p className="font-body-md text-on-surface-variant leading-relaxed">
              {complaint.description}
            </p>
          </div>

          {/* Location Section */}
          <div className="p-6 rounded-2xl bg-surface-container-low/50 border border-outline-variant/30">
            <h2 className="font-headline-md text-base font-semibold text-primary mb-2 flex items-center gap-2">
              <span className="material-symbols-outlined text-xl text-secondary">location_on</span>
              Verified Location
            </h2>
            <p className="font-body-md text-on-surface font-medium">
              {locationLabel}
            </p>
            {lat && lng && (
              <p className="font-body-sm text-xs text-on-surface-variant/70 mt-1">
                GPS Lat: {Number(lat).toFixed(6)}, Lng: {Number(lng).toFixed(6)}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}