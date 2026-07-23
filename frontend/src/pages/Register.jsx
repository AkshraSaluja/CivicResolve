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

  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState('');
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

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setIsSubmitting(true);
    try {
      await register(fullName, email, password, phone);
      navigate('/');
    } catch (err) {
      setFormError(err?.message || 'Unable to create your account. Please try again.');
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
            Join CivicResolve to report issues and track municipal resolution.
          </p>
        </div>

        {formError && (
          <div className="mb-6 rounded-2xl bg-error-container text-on-error-container p-4 font-body-sm text-sm border border-error/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-error text-xl">error</span>
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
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
            Create Account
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