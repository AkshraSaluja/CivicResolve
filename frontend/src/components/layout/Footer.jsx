import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-primary text-white pt-24 pb-12 border-t border-outline-variant/20">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop">
        <div className="flex flex-col md:flex-row justify-between items-start gap-16 mb-16">
          <div className="max-w-md">
            <Link
              to="/"
              className="font-display-md text-display-md font-bold text-white tracking-tighter flex items-center gap-2 mb-6"
            >
              <span className="material-symbols-outlined text-secondary-fixed text-4xl">
                location_city
              </span>
              CivicResolve
            </Link>
            <p className="font-body-md text-body-md text-white/70 leading-relaxed">
              The digital infrastructure for modern municipal accountability. We bridge the gap between residents and city services through cutting-edge AI technology.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 sm:gap-16 w-full md:w-auto">
            <div>
              <h5 className="font-label-caps text-label-caps text-secondary-fixed mb-6 uppercase tracking-wider">
                Platform
              </h5>
              <ul className="space-y-4 font-body-sm text-body-sm">
                <li>
                  <Link to="/dashboard" className="text-white/70 hover:text-white transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link to="/analytics" className="text-white/70 hover:text-white transition-colors">
                    Open Data
                  </Link>
                </li>
                <li>
                  <Link to="/complaints/new" className="text-white/70 hover:text-white transition-colors">
                    Report Issue
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h5 className="font-label-caps text-label-caps text-secondary-fixed mb-6 uppercase tracking-wider">
                Support
              </h5>
              <ul className="space-y-4 font-body-sm text-body-sm">
                <li>
                  <a href="#help" className="text-white/70 hover:text-white transition-colors">
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#contact" className="text-white/70 hover:text-white transition-colors">
                    Contact Us
                  </a>
                </li>
                <li>
                  <a href="#status" className="text-white/70 hover:text-white transition-colors">
                    System Status
                  </a>
                </li>
              </ul>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <h5 className="font-label-caps text-label-caps text-secondary-fixed mb-6 uppercase tracking-wider">
                Connect
              </h5>
              <div className="flex gap-3">
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer transition-all">
                  <span className="material-symbols-outlined text-[20px]">public</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer transition-all">
                  <span className="material-symbols-outlined text-[20px]">hub</span>
                </div>
                <div className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 cursor-pointer transition-all">
                  <span className="material-symbols-outlined text-[20px]">shield</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-12 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="font-body-sm text-body-sm text-white/50 text-center md:text-left">
            © 2026 CivicResolve Municipal Systems. All rights reserved. Built for public accountability.
          </p>
          <div className="flex gap-8">
            <a href="#privacy" className="text-body-sm text-white/50 hover:text-white transition-colors">
              Privacy Policy
            </a>
            <a href="#terms" className="text-body-sm text-white/50 hover:text-white transition-colors">
              Terms of Service
            </a>
            <span className="text-body-sm text-white/30">v2.8.0</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
