// frontend/src/App.jsx
import React from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ComplaintsProvider } from './context/ComplaintsContext';
import AppLayout from './components/layout/AppLayout';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import NewComplaint from './pages/NewComplaint';
import MyComplaints from './pages/MyComplaints';
import ComplaintDetail from './pages/ComplaintDetail';
import OfficerDashboard from './pages/OfficerDashboard';
import Analytics from './pages/Analytics';
import UserManagement from './pages/UserManagement';

// ---------------------------------------------------------------------------
// 404
// ---------------------------------------------------------------------------
function NotFound() {
  return (
    <div className="flex flex-col items-center text-center py-24">
      <p className="font-display text-5xl font-bold text-primary mb-3">404</p>
      <h1 className="font-display text-xl font-bold text-ink mb-2">
        Page not found
      </h1>
      <p className="font-sans text-ink/60 text-sm mb-6">
        The page you're looking for doesn't exist or has been moved.
      </p>
      <Link
        to="/"
        className="font-sans text-sm bg-primary text-white rounded-card px-4 py-2 hover:bg-primary-dark transition-colors duration-150"
      >
        Back to Home
      </Link>
    </div>
  );
}

// ---------------------------------------------------------------------------
// App
// ---------------------------------------------------------------------------
export default function App() {
  return (
    <AuthProvider>
      <ComplaintsProvider>
        <BrowserRouter>
          <Routes>
            <Route
              path="/"
              element={
                <AppLayout>
                  <Home />
                </AppLayout>
              }
            />
            <Route
              path="/login"
              element={
                <AppLayout>
                  <Login />
                </AppLayout>
              }
            />
            <Route
              path="/register"
              element={
                <AppLayout>
                  <Register />
                </AppLayout>
              }
            />

            <Route
              path="/complaints/new"
              element={
                <AppLayout>
                  <ProtectedRoute>
                    <NewComplaint />
                  </ProtectedRoute>
                </AppLayout>
              }
            />
            <Route
              path="/complaints/my"
              element={
                <AppLayout>
                  <ProtectedRoute>
                    <MyComplaints />
                  </ProtectedRoute>
                </AppLayout>
              }
            />
            <Route
              path="/complaints/:id"
              element={
                <AppLayout>
                  <ProtectedRoute>
                    <ComplaintDetail />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            {/* Officer & Admin Protected Routes */}
            <Route
              path="/dashboard"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['officer', 'admin']}>
                    <OfficerDashboard />
                  </ProtectedRoute>
                </AppLayout>
              }
            />
            <Route
              path="/analytics"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['admin']}>
                    <Analytics />
                  </ProtectedRoute>
                </AppLayout>
              }
            />
            <Route
              path="/users"
              element={
                <AppLayout>
                  <ProtectedRoute allowedRoles={['admin']}>
                    <UserManagement />
                  </ProtectedRoute>
                </AppLayout>
              }
            />

            <Route
              path="*"
              element={
                <AppLayout>
                  <NotFound />
                </AppLayout>
              }
            />
          </Routes>
        </BrowserRouter>
      </ComplaintsProvider>
    </AuthProvider>
  );
}