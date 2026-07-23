import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Button from '../components/ui/Button';
import Input from '../components/ui/Input';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setFormError(err?.message || 'Unable to sign in. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="hero-mesh min-h-[85vh] flex items-center justify-center px-margin-mobile md:px-margin-desktop py-16">
      <div className="w-full max-w-md glass-card rounded-[32px] p-8 md:p-10 ai-glow border border-outline-variant/40 shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mx-auto mb-4 border border-primary/20">
            <span className="material-symbols-outlined text-[32px]">lock</span>
          </div>
          <h1 className="font-display-md text-headline-lg font-bold text-primary">
            Welcome Back
          </h1>
          <p className="font-body-sm text-on-surface-variant mt-2">
            Sign in to manage and track your civic reports.
          </p>
        </div>

        {formError && (
          <div className="mb-6 rounded-2xl bg-error-container text-on-error-container p-4 font-body-sm text-sm border border-error/20 flex items-center gap-3">
            <span className="material-symbols-outlined text-error text-xl">error</span>
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <Input
            label="Email Address"
            name="email"
            type="email"
            icon="mail"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <Input
            label="Password"
            name="password"
            type="password"
            icon="key"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            isLoading={isSubmitting}
            disabled={isSubmitting}
            className="w-full mt-2"
          >
            Sign In
          </Button>
        </form>

        <p className="mt-8 text-center font-body-sm text-sm text-on-surface-variant">
          Don't have an account?{' '}
          <Link to="/register" className="font-label-bold text-primary hover:underline">
            Register here
          </Link>
        </p>
      </div>
    </div>
  );
}