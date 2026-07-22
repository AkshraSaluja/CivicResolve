import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Home() {
  const { user } = useAuth();

  const reportHref = user ? '/complaints/new' : '/register';
  const trackHref = user ? (user.role === 'citizen' ? '/complaints/my' : '/dashboard') : '/login';

  return (
    <div className="bg-background overflow-hidden">
      {/* Hero Section */}
      <section className="hero-mesh relative overflow-hidden py-24 md:py-36">
        <div className="absolute top-20 left-10 w-64 h-64 bg-primary/10 rounded-full blur-3xl animate-float"></div>
        <div
          className="absolute bottom-20 right-10 w-96 h-96 bg-secondary/10 rounded-full blur-3xl animate-float"
          style={{ animationDelay: '-3s' }}
        ></div>

        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop text-center relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-tertiary-fixed/60 text-on-tertiary-fixed-variant font-label-caps text-[11px] mb-8 shadow-sm border border-tertiary-fixed-dim/40 backdrop-blur-md">
            <span
              className="material-symbols-outlined text-[16px] animate-pulse text-tertiary"
              style={{ fontVariationSettings: "'FILL' 1" }}
            >
              auto_awesome
            </span>
            AI-POWERED CIVIC TRIAGE ENGINE
          </div>

          <h1 className="font-display-lg text-display-lg md:text-[72px] md:leading-[80px] text-primary mb-8 max-w-5xl mx-auto tracking-tighter">
            Your City,{' '}
            <span className="text-secondary relative inline-block">
              Resolved.
              <svg
                className="absolute -bottom-2 left-0 w-full"
                height="8"
                preserveAspectRatio="none"
                viewBox="0 0 100 8"
              >
                <path d="M0 7C30 7 70 1 100 1" fill="none" stroke="#006a61" strokeWidth="3"></path>
              </svg>
            </span>
          </h1>

          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-2xl mx-auto mb-12 leading-relaxed opacity-90">
            Connecting residents with local authorities through instant AI-powered reporting. Turn a photo into a tracked, resolved civic issue in seconds.
          </p>

          <div className="flex flex-col sm:flex-row justify-center gap-5">
            <Link to={reportHref}>
              <button className="w-full sm:w-auto bg-primary text-on-primary px-10 py-5 rounded-2xl font-headline-md text-headline-md flex items-center justify-center gap-3 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1 active:scale-95">
                <span className="material-symbols-outlined text-2xl">add_a_photo</span>
                Report an Issue
              </button>
            </Link>

            <Link to={trackHref}>
              <button className="w-full sm:w-auto bg-white border border-outline-variant text-primary px-10 py-5 rounded-2xl font-headline-md text-headline-md flex items-center justify-center gap-3 hover:bg-surface-container-low transition-all active:scale-95">
                <span className="material-symbols-outlined text-2xl">analytics</span>
                Track Progress
              </button>
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop py-24">
        <div className="mb-16 text-center">
          <h2 className="font-display-md text-display-md text-primary mb-4 tracking-tight">
            Empowering Communities
          </h2>
          <p className="font-body-lg text-body-lg text-on-surface-variant max-w-xl mx-auto opacity-80">
            Modern tools built for municipal efficiency and public accountability.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-gutter">
          {/* Main Feature Card */}
          <div className="md:col-span-8 bg-white border border-outline-variant/40 rounded-[32px] p-8 md:p-10 bento-card relative overflow-hidden flex flex-col justify-between min-h-[460px] shadow-sm">
            <div className="relative z-10 max-w-xl">
              <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mb-8 border border-primary/20">
                <span className="material-symbols-outlined text-[32px]">photo_camera</span>
              </div>
              <h3 className="font-headline-lg text-headline-lg text-primary mb-4">
                Snap &amp; Send Reporting
              </h3>
              <p className="font-body-md text-body-md text-on-surface-variant leading-relaxed">
                Upload a photo of any civic issue. Our system automatically extracts GPS coordinates and creates a geofenced report for precise municipal dispatching.
              </p>
            </div>

            <div className="mt-8 lg:mt-0 lg:absolute right-0 bottom-0 lg:w-1/2 h-64 lg:h-full group-hover:scale-105 transition-transform duration-700">
              <img
                className="w-full h-full object-cover object-left opacity-95 rounded-2xl lg:rounded-none lg:rounded-tl-[32px]"
                src="https://images.unsplash.com/photo-1573164713988-8665fc963095?auto=format&fit=crop&w=1000&q=80"
                alt="CivicResolve Mobile Interface"
              />
            </div>
          </div>

          {/* AI Triage Card */}
          <div className="md:col-span-4 glass-card rounded-[32px] p-8 md:p-10 bento-card ai-glow flex flex-col min-h-[460px] border-tertiary/10">
            <div className="w-14 h-14 bg-tertiary/10 rounded-2xl flex items-center justify-center text-tertiary mb-8 border border-tertiary/20">
              <span
                className="material-symbols-outlined text-[32px]"
                style={{ fontVariationSettings: "'FILL' 1" }}
              >
                psychology
              </span>
            </div>
            <h3 className="font-headline-md text-headline-md text-primary mb-4">
              AI-Triage Hub
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-8 leading-relaxed">
              Automated classification systems categorize issues—from infrastructure to sanitation—instantly notifying departments.
            </p>

            <div className="mt-auto bg-white/70 backdrop-blur-md rounded-2xl p-6 border border-tertiary/10 shadow-inner">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-secondary animate-pulse"></div>
                  <span className="font-label-caps text-[10px] text-secondary tracking-wider">
                    PROCESSING #9421
                  </span>
                </div>
                <span className="text-[10px] font-label-bold text-on-surface-variant">
                  92% Match
                </span>
              </div>
              <div className="h-2 bg-surface-container rounded-full overflow-hidden">
                <div className="h-full bg-secondary w-[92%] transition-all duration-1000"></div>
              </div>
              <div className="mt-4 flex gap-2">
                <span className="px-2.5 py-1 bg-surface-container-high rounded-md text-[10px] font-label-bold text-primary">
                  Sanitation
                </span>
                <span className="px-2.5 py-1 bg-surface-container-high rounded-md text-[10px] font-label-bold text-primary">
                  Priority: High
                </span>
              </div>
            </div>
          </div>

          {/* Live Resolution Tracking Card */}
          <div className="md:col-span-4 bg-white border border-outline-variant/40 rounded-[32px] p-8 md:p-10 bento-card flex flex-col min-h-[460px] shadow-sm">
            <div className="w-14 h-14 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary mb-8 border border-secondary/20">
              <span className="material-symbols-outlined text-[32px]">timeline</span>
            </div>
            <h3 className="font-headline-md text-headline-md text-primary mb-4">
              Live Resolution
            </h3>
            <p className="font-body-sm text-body-sm text-on-surface-variant mb-8 leading-relaxed">
              Follow your report from submission to resolution with real-time status updates and officer assignments.
            </p>

            <div className="space-y-6 relative mt-auto">
              <div className="absolute left-[9px] top-2 bottom-2 w-px bg-outline-variant/40"></div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-[18px] h-[18px] rounded-full bg-secondary flex items-center justify-center border-4 border-white shadow-sm">
                  <span className="material-symbols-outlined text-white text-[10px] font-bold">
                    check
                  </span>
                </div>
                <span className="text-body-sm font-label-bold text-primary">Report Received</span>
              </div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-[18px] h-[18px] rounded-full bg-secondary flex items-center justify-center border-4 border-white shadow-sm">
                  <span className="material-symbols-outlined text-white text-[10px] font-bold">
                    check
                  </span>
                </div>
                <span className="text-body-sm font-label-bold text-primary">Crew Dispatched</span>
              </div>
              <div className="flex items-center gap-4 relative z-10">
                <div className="w-[18px] h-[18px] rounded-full bg-surface-container-high flex items-center justify-center border-4 border-white shadow-sm"></div>
                <span className="text-body-sm font-label-bold text-on-surface-variant/50">
                  Work Completed
                </span>
              </div>
            </div>
          </div>

          {/* Map Integration Card */}
          <div className="md:col-span-8 bg-primary rounded-[32px] overflow-hidden bento-card min-h-[460px] group relative flex flex-col justify-end p-8 md:p-12 shadow-md">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-[2000ms] group-hover:scale-105 opacity-40 mix-blend-overlay"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=1200&q=80')",
              }}
            ></div>
            <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/60 to-transparent"></div>

            <div className="relative z-10 max-w-xl">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary-container text-on-secondary-container font-label-caps text-[11px] mb-4">
                <span className="w-2 h-2 rounded-full bg-secondary animate-ping"></span>
                LIVE CITY MAP
              </span>
              <h3 className="font-display-md text-display-md text-on-primary mb-4 tracking-tight">
                City-Wide Impact
              </h3>
              <p className="font-body-lg text-body-lg text-white/80 leading-relaxed">
                Visualize active resolutions across your municipality and see the collective power of civic engagement.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="bg-surface-container-low/60 py-24 border-t border-outline-variant/30">
        <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
          <div className="text-center mb-20">
            <h2 className="font-display-md text-display-md text-primary tracking-tight">
              Simple Three-Step Resolution
            </h2>
            <p className="mt-4 text-on-surface-variant font-body-lg">
              From street-level reporting to departmental action.
            </p>
          </div>

          <div className="relative">
            {/* Animated Connecting Line */}
            <div className="hidden md:block absolute top-12 left-0 w-full h-[2px] bg-outline-variant/30 overflow-hidden">
              <div className="h-full bg-gradient-to-r from-primary via-secondary to-tertiary w-full animate-pulse"></div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-16 md:gap-12 relative z-10">
              {/* Step 1 */}
              <div className="flex flex-col items-center text-center group">
                <div className="w-24 h-24 rounded-3xl bg-primary text-on-primary flex items-center justify-center mb-8 border-8 border-white shadow-xl group-hover:rotate-6 transition-transform duration-500">
                  <span className="material-symbols-outlined text-4xl">photo_camera</span>
                </div>
                <h4 className="font-headline-md text-headline-md text-primary mb-4">1. Capture</h4>
                <p className="font-body-md text-body-md text-on-surface-variant px-4 leading-relaxed">
                  Snap a clear photo through the app. Our AI automatically extracts location metadata instantly.
                </p>
              </div>

              {/* Step 2 */}
              <div className="flex flex-col items-center text-center group">
                <div
                  className="w-24 h-24 rounded-3xl bg-tertiary text-on-tertiary flex items-center justify-center mb-8 border-8 border-white shadow-xl group-hover:-rotate-6 transition-transform duration-500"
                  style={{ animationDelay: '0.2s' }}
                >
                  <span className="material-symbols-outlined text-4xl">account_tree</span>
                </div>
                <h4 className="font-headline-md text-headline-md text-primary mb-4">2. Triage</h4>
                <p className="font-body-md text-body-md text-on-surface-variant px-4 leading-relaxed">
                  The AI Hub analyzes issue type, urgency, and routes it directly to the responsible municipal team.
                </p>
              </div>

              {/* Step 3 */}
              <div className="flex flex-col items-center text-center group">
                <div
                  className="w-24 h-24 rounded-3xl bg-secondary text-on-secondary flex items-center justify-center mb-8 border-8 border-white shadow-xl group-hover:rotate-6 transition-transform duration-500"
                  style={{ animationDelay: '0.4s' }}
                >
                  <span className="material-symbols-outlined text-4xl">task_alt</span>
                </div>
                <h4 className="font-headline-md text-headline-md text-primary mb-4">3. Resolve</h4>
                <p className="font-body-md text-body-md text-on-surface-variant px-4 leading-relaxed">
                  Track repair crews live. Receive a confirmation photo once the work is completed and verified.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}