import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [role, setRole] = useState('citizen'); // 'citizen' or 'officer'
  const [department, setDepartment] = useState('');

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [pendingMessage, setPendingMessage] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const validate = () => {
    const errors = {};

    if (!fullName.trim()) errors.fullName = 'Full name is required.';
    if (!email.trim()) errors.email = 'Email is required.';
    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters.';
    }

    return errors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setPendingMessage('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      const result = await register(fullName, email, password, phone, role, department);
      if (role === 'officer' || result?.message) {
        setPendingMessage(result?.message || 'Your account is awaiting administrator approval.');
      } else {
        navigate('/complaints/my');
      }
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Unable to create your account. Please try again.';
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const clearFieldError = (field) => {
    setFieldErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
  };

  if (pendingMessage) {
    return (
      <div className="hero-mesh min-h-[85vh] flex items-center justify-center px-margin-mobile md:px-margin-desktop py-16">
        <div className="w-full max-w-lg glass-card rounded-[32px] p-8 md:p-10 border border-outline-variant/40 shadow-2xl text-center">
          <div className="w-16 h-16 bg-amber-500/10 rounded-2xl flex items-center justify-center text-amber-600 mx-auto mb-4 border border-amber-500/20">
            <span className="material-symbols-outlined text-[36px]">hourglass_top</span>
          </div>
          <h2 className="font-display-md text-headline-lg font-bold text-primary mb-2">
            Registration Submitted
          </h2>
          <p className="font-body-md text-on-surface-variant mb-6 text-base leading-relaxed">
            {pendingMessage}
          </p>
          <div className="p-4 bg-surface-container-high rounded-2xl border border-outline-variant/30 text-left font-body-sm text-xs text-on-surface-variant mb-8 space-y-1">
            <p className="font-bold text-on-surface">Account Details:</p>
            <p>• Name: {fullName}</p>
            <p>• Email: {email}</p>
            <p>• Role Requested: Municipal Officer ({department || 'General'})</p>
          </div>
          <Link to="/login">
            <Button variant="primary" size="lg" className="w-full">
              Back to Sign In
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="hero-mesh min-h-[85vh] flex items-center justify-center px-margin-mobile md:px-margin-desktop py-16">
      <div className="w-full max-w-lg glass-card rounded-[32px] p-8 md:p-10 ai-glow border border-outline-variant/40 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-secondary/10 rounded-2xl flex items-center justify-center text-secondary mx-auto mb-4 border border-secondary/20">
            <span className="material-symbols-outlined text-[32px]">person_add</span>
          </div>
          <h1 className="font-display-md text-headline-lg font-bold text-primary">
            Create Your Account
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-2">
            Join CivicResolve to report issues or manage municipal resolution.
          </p>
        </div>

        {formError && (
          <div className="mb-6 rounded-2xl bg-error-container text-on-error-container p-4 font-body-sm text-sm border border-error/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-error text-xl">error</span>
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          {/* Role Selection */}
          <div className="space-y-1.5">
            <label className="block font-label-bold text-label-bold text-on-surface">
              Account Role
            </label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setRole('citizen')}
                className={`p-3.5 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-sm font-label-bold ${
                  role === 'citizen'
                    ? 'border-primary bg-primary/10 text-primary shadow-sm'
                    : 'border-outline-variant/50 bg-surface-container/50 text-on-surface-variant hover:border-outline-variant'
                }`}
              >
                <span className="material-symbols-outlined text-2xl">person</span>
                Citizen
              </button>
              <button
                type="button"
                onClick={() => setRole('officer')}
                className={`p-3.5 rounded-2xl border flex flex-col items-center gap-1.5 transition-all text-sm font-label-bold ${
                  role === 'officer'
                    ? 'border-primary bg-primary/10 text-primary shadow-sm'
                    : 'border-outline-variant/50 bg-surface-container/50 text-on-surface-variant hover:border-outline-variant'
                }`}
              >
                <span className="material-symbols-outlined text-2xl">badge</span>
                Municipal Officer
              </button>
            </div>
            {role === 'officer' && (
              <p className="font-body-xs text-xs text-amber-700 dark:text-amber-400 bg-amber-500/10 p-2.5 rounded-xl border border-amber-500/20 mt-2 flex items-center gap-2">
                <span className="material-symbols-outlined text-sm">info</span>
                Officer accounts require administrator approval before access is granted.
              </p>
            )}
          </div>

          <Input
            label="Full Name"
            name="fullName"
            type="text"
            icon="person"
            placeholder="Jane Doe"
            value={fullName}
            onChange={(e) => {
              setFullName(e.target.value);
              clearFieldError('fullName');
            }}
            error={fieldErrors.fullName}
            required
          />

          <Input
            label="Email Address"
            name="email"
            type="email"
            icon="mail"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError('email');
            }}
            error={fieldErrors.email}
            required
          />

          <Input
            label="Password"
            name="password"
            type="password"
            icon="key"
            placeholder="••••••••"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError('password');
            }}
            error={fieldErrors.password}
            helperText={!fieldErrors.password ? 'At least 8 characters required.' : undefined}
            required
          />

          {role === 'officer' && (
            <div className="space-y-1.5">
              <label className="block font-label-bold text-label-bold text-on-surface">
                Department
              </label>
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant/70 text-xl pointer-events-none">
                  domain
                </span>
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full bg-surface-container-high/60 border border-outline-variant/50 rounded-2xl py-3 pl-11 pr-4 text-on-surface text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all appearance-none"
                >
                  <option value="">Select Department (Optional)</option>
                  <option value="roads">Roads & Infrastructure</option>
                  <option value="sanitation">Sanitation & Waste</option>
                  <option value="water">Water & Sewage</option>
                  <option value="lighting">Public Lighting</option>
                  <option value="general">General Municipal Services</option>
                </select>
              </div>
            </div>
          )}

          <Input
            label="Phone Number (Optional)"
            name="phone"
            type="tel"
            icon="call"
            placeholder="+1 (555) 000-0000"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />

          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            disabled={isSubmitting}
            className="w-full mt-4"
          >
            {role === 'officer' ? 'Submit Officer Application' : 'Create Citizen Account'}
          </Button>
        </form>

        <p className="mt-8 text-center font-body-sm text-sm text-on-surface-variant">
          Already have an account?{' '}
          <Link to="/login" className="font-label-bold text-primary hover:underline">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
}