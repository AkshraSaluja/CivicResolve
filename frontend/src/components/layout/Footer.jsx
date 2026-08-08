import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-primary text-white py-6 border-t border-outline-variant/20 text-center">
      <div className="max-w-container-max mx-auto px-margin-mobile md:px-margin-desktop flex items-center justify-center">
        <a
          href="mailto:contact@civicresolve.gov"
          className="text-white/80 hover:text-white transition-colors flex items-center gap-1.5 font-label-bold text-sm"
        >
          <span className="material-symbols-outlined text-lg">mail</span>
          Contact Us
        </a>
      </div>
    </footer>
  );
}

