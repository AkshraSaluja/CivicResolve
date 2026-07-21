import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';

export default function AppLayout({ children }) {
  return (
    <div className="font-body-md min-h-screen bg-background text-on-background flex flex-col selection:bg-primary-fixed selection:text-on-primary-fixed">
      <Navbar />
      <main className="pt-20 flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}