// frontend/src/App.jsx
import React from 'react';
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  Navigate,
} from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppLayout from './components/layout/AppLayout';

// ---------------------------------------------------------------------------
// ProtectedRoute
//
// Temporary inline guard for Module 2 (mock auth). Checks useAuth().user and
// redirects to /login if absent. Module 3 will move this into its own file
// (components/auth/ProtectedRoute.jsx or similar) once real API-backed auth
// is wired up — keep the same "children" prop shape when that happens so
// call sites below don't need to change.
// ---------------------------------------------------------------------------
function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <p className="font-sans text-ink/60">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// ---------------------------------------------------------------------------
// Public pages
// ---------------------------------------------------------------------------
function Home() {
  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-3xl font-bold text-ink mb-3">
        Welcome to CivicResolve
      </h1>
      <p className="font-sans text-ink/70 mb-6">
        Report civic issues in your area — potholes, garbage, streetlights,
        and more — and track them through to resolution.
      </p>
      <div className="flex gap-3">
        <Link
          to="/login"
          className="font-sans text-sm bg-primary text-white rounded-card px-4 py-2 hover:bg-primary-dark transition-colors duration-150"
        >
          Login
        </Link>
        <Link
          to="/register"
          className="font-sans text-sm border border-primary text-primary rounded-card px-4 py-2 hover:bg-primary hover:text-white transition-colors duration-150"
        >
          Register
        </Link>
      </div>
    </div>
  );
}

function Login() {
  return (
    <div className="max-w-md">
      <h1 className="font-display text-2xl font-bold text-ink mb-2">Login</h1>
      <p className="font-sans text-ink/60 text-sm">
        Login Page — Module 2
      </p>
    </div>
  );
}

function Register() {
  return (
    <div className="max-w-md">
      <h1 className="font-display text-2xl font-bold text-ink mb-2">
        Register
      </h1>
      <p className="font-sans text-ink/60 text-sm">
        Register Page — Module 2
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Citizen pages (placeholders — Module 3)
// ---------------------------------------------------------------------------
function NewComplaint() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink mb-2">
        New Complaint Page - Module 3
      </h1>
      <p className="font-sans text-ink/60 text-sm">
        Complaint submission form will be built here.
      </p>
    </div>
  );
}

function MyComplaints() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink mb-2">
        My Complaints Page - Module 3
      </h1>
      <p className="font-sans text-ink/60 text-sm">
        A list of the citizen's submitted complaints will be built here.
      </p>
    </div>
  );
}

function ComplaintDetail() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink mb-2">
        Complaint Detail Page - Module 3
      </h1>
      <p className="font-sans text-ink/60 text-sm">
        Single complaint detail view will be built here.
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Officer / Admin pages (placeholders — Module 4)
// ---------------------------------------------------------------------------
function Dashboard() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink mb-2">
        Dashboard Page - Module 4
      </h1>
      <p className="font-sans text-ink/60 text-sm">
        Officer/admin complaint management dashboard will be built here.
      </p>
    </div>
  );
}

function Analytics() {
  return (
    <div>
      <h1 className="font-display text-2xl font-bold text-ink mb-2">
        Analytics Page - Module 4
      </h1>
      <p className="font-sans text-ink/60 text-sm">
        Complaint analytics and reporting will be built here.
      </p>
    </div>
  );
}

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

          <Route
            path="/dashboard"
            element={
              <AppLayout>
                <ProtectedRoute>
                  <Dashboard />
                </ProtectedRoute>
              </AppLayout>
            }
          />
          <Route
            path="/analytics"
            element={
              <AppLayout>
                <ProtectedRoute>
                  <Analytics />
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
    </AuthProvider>
  );
}