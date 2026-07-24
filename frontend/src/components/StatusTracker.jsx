import React from 'react';

const STEPS = [
  { key: 'submitted', label: 'Submitted', icon: 'send' },
  { key: 'acknowledged', label: 'Acknowledged', icon: 'mark_email_read' },
  { key: 'in_progress', label: 'In Progress', icon: 'engineering' },
  { key: 'resolved', label: 'Resolved', icon: 'task_alt' },
];

export default function StatusTracker({ currentStatus }) {
  const currentIndex = STEPS.findIndex((step) => step.key === currentStatus);
  const activeIndex = currentIndex === -1 ? 0 : currentIndex;

  return (
    <div className="bg-surface-container-low/70 p-6 md:p-8 rounded-3xl border border-outline-variant/30">
      <h3 className="font-label-caps text-xs text-on-surface-variant uppercase tracking-wider mb-6">
        Live Resolution Progress
      </h3>
      <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:gap-0">
        {STEPS.map((step, index) => {
          const isComplete = index <= activeIndex;
          const isCurrent = index === activeIndex;
          const isLastStep = index === STEPS.length - 1;

          return (
            <div key={step.key} className="flex flex-1 flex-col items-start sm:items-center">
              <div className="flex w-full items-center">
                {/* Icon Circle */}
                <div
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-2xl transition-all ${
                    isCurrent
                      ? 'bg-secondary text-on-secondary shadow-lg shadow-secondary/30 scale-110'
                      : isComplete
                      ? 'bg-primary text-on-primary shadow-sm'
                      : 'border border-outline-variant/60 bg-white text-on-surface-variant/40'
                  }`}
                >
                  <span className="material-symbols-outlined text-lg">{step.icon}</span>
                </div>

                {/* Connecting line */}
                {!isLastStep && (
                  <div
                    className={`ml-2 hidden h-1 flex-1 rounded-full sm:mx-3 sm:block transition-colors ${
                      index < activeIndex ? 'bg-primary' : 'bg-outline-variant/40'
                    }`}
                  />
                )}
              </div>

              <span
                className={`mt-3 font-label-bold text-xs sm:text-center ${
                  isCurrent
                    ? 'text-secondary font-bold'
                    : isComplete
                    ? 'text-primary font-semibold'
                    : 'text-on-surface-variant/40'
                }`}
              >
                {step.label}
              </span>

              {/* Mobile vertical connector */}
              {!isLastStep && (
                <div
                  className={`ml-5 mt-2 h-6 w-0.5 sm:hidden ${
                    index < activeIndex ? 'bg-primary' : 'bg-outline-variant/40'
                  }`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}