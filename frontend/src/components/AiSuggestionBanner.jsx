import React from 'react';
import { Link } from 'react-router-dom';

export default function AiSuggestionBanner({ complaint }) {
  if (!complaint) return null;

  const isDuplicate = complaint.isDuplicate !== undefined ? complaint.isDuplicate : complaint.is_duplicate;
  const duplicateOf = complaint.duplicateOf !== undefined ? complaint.duplicateOf : complaint.duplicate_of;
  const aiCategory = complaint.aiCategory !== undefined ? complaint.aiCategory : complaint.ai_category;
  const aiConfidence = complaint.aiConfidence !== undefined ? complaint.aiConfidence : complaint.ai_confidence;
  const category = complaint.category;

  // 1. Duplicate Warning Banner
  if (isDuplicate && duplicateOf) {
    return (
      <div className="bg-error-container/40 border border-error/30 text-on-error-container rounded-2xl p-5 mt-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 font-body-sm text-sm">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-error text-2xl">warning</span>
          <div>
            <span className="font-label-bold text-error block sm:inline mr-1">Potential Duplicate:</span>
            This report appears to match an existing civic complaint.
          </div>
        </div>
        <Link
          to={`/complaints/${duplicateOf}`}
          className="inline-flex items-center text-error font-label-bold hover:underline shrink-0 gap-1"
        >
          View original report <span className="material-symbols-outlined text-sm">arrow_forward</span>
        </Link>
      </div>
    );
  }

  // 2. Category Suggestion Banner
  const cleanAiCat = aiCategory?.toLowerCase().trim().replace(/_/g, ' ');
  const cleanUserCat = category?.toLowerCase().trim().replace(/_/g, ' ');

  if (cleanAiCat && cleanUserCat && cleanAiCat !== cleanUserCat) {
    const confidencePercent = typeof aiConfidence === 'number'
      ? `${Math.round(aiConfidence * 100)}%`
      : 'N/A';

    return (
      <div className="glass-card ai-glow rounded-2xl p-5 mt-6 font-body-sm text-sm border-tertiary/20 flex items-start gap-3">
        <span className="material-symbols-outlined text-tertiary text-2xl shrink-0" style={{ fontVariationSettings: "'FILL' 1" }}>
          auto_awesome
        </span>
        <div>
          <span className="font-label-bold text-tertiary block sm:inline mr-1">AI Triage Suggestion:</span>
          System analysis categorizes this issue as <span className="font-label-bold text-primary capitalize">{cleanAiCat}</span> (confidence: {confidencePercent}) rather than <span className="font-label-bold text-on-surface-variant capitalize">{cleanUserCat}</span>.
        </div>
      </div>
    );
  }

  return null;
}

