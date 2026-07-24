import React from 'react';
import { Card, Badge } from './ui/Card';
import { Link } from 'react-router-dom';

export default function ComplaintRow({ complaint, onStatusChange, onReassign }) {
  if (!complaint) return null;

  const { id, title, description, imageUrl, photoUrl, status, priority, category } = complaint;
  const image = photoUrl || imageUrl;

  const truncatedDescription =
    description && description.length > 120
      ? `${description.slice(0, 120)}...`
      : description;

  const handleStatusChange = (e) => {
    if (onStatusChange) {
      onStatusChange(id, e.target.value);
    }
  };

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

  return (
    <div className="bg-white border border-outline-variant/40 rounded-3xl p-6 bento-card mb-4 shadow-sm">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row gap-5 items-start sm:items-center flex-1 min-w-0">
          {image ? (
            <img
              src={getImageUrl(image)}
              alt={title || 'Complaint thumbnail'}
              className="w-20 h-20 rounded-2xl object-cover shrink-0"
            />
          ) : (
            <div className="w-20 h-20 rounded-2xl bg-surface-container-high flex flex-col items-center justify-center text-on-surface-variant/50 shrink-0">
              <span className="material-symbols-outlined text-2xl">image_not_supported</span>
              <span className="text-[9px] font-label-bold mt-1">No Photo</span>
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <Link to={`/complaints/${id}`} className="hover:underline">
                <h3 className="font-headline-md text-base font-semibold text-primary truncate">
                  {title || category}
                </h3>
              </Link>
            </div>
            <p className="font-body-sm text-on-surface-variant text-sm mt-1 line-clamp-2">
              {truncatedDescription}
            </p>
            <div className="flex flex-wrap gap-2 mt-3">
              <Badge status={status} />
              <Badge priority={priority} />
            </div>
          </div>
        </div>

        <div className="shrink-0 w-full md:w-auto flex items-center gap-3 pt-4 md:pt-0 border-t md:border-t-0 border-outline-variant/30">
          {onReassign && (
            <button
              type="button"
              onClick={onReassign}
              className="font-label-bold text-xs bg-surface-container-high hover:bg-surface-container-highest text-primary px-4 py-2.5 rounded-xl transition flex items-center gap-1.5 border border-outline-variant/40"
            >
              <span className="material-symbols-outlined text-base">person_add</span>
              Reassign
            </button>
          )}

          <div className="relative flex-1 md:w-44">
            <select
              value={status || 'submitted'}
              onChange={handleStatusChange}
              className="w-full font-label-bold text-xs bg-white text-primary border border-outline-variant rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-primary/20 appearance-none cursor-pointer pr-9"
            >
              <option value="submitted">Submitted</option>
              <option value="acknowledged">Acknowledged</option>
              <option value="in_progress">In Progress</option>
              <option value="resolved">Resolved</option>
            </select>
            <span className="material-symbols-outlined text-base text-on-surface-variant absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              expand_more
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

