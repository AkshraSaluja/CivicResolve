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
  const [isPendingNotice, setIsPendingNotice] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);
  const [resetMessage, setResetMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsPendingNotice(false);
    setIsSubmitting(true);

    try {
      const loggedUser = await login(email, password);
      
      // Auto-redirect based on role
      if (loggedUser?.role === 'officer' || loggedUser?.role === 'admin') {
        navigate('/dashboard');
      } else {
        navigate('/complaints/my');
      }
    } catch (err) {
      const msg = err?.response?.data?.error?.message || err?.message || 'Unable to sign in. Please try again.';
      if (msg.toLowerCase().includes('awaiting administrator approval') || msg.toLowerCase().includes('pending')) {
        setIsPendingNotice(true);
      }
      setFormError(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleForgotPassword = (e) => {
    e.preventDefault();
    setResetMessage('Password reset instructions have been sent to your email address (Simulated).');
    setTimeout(() => {
      setResetMessage('');
      setShowForgotPassword(false);
    }, 4000);
  };

  return (
    <div className="hero-mesh min-h-[85vh] flex items-center justify-center px-margin-mobile md:px-margin-desktop py-16">
      <div className="w-full max-w-md glass-card rounded-[32px] p-8 md:p-10 ai-glow border border-outline-variant/40 shadow-2xl relative">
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
          <div className={`mb-6 rounded-2xl p-4 font-body-sm text-sm border flex items-start gap-3 ${
            isPendingNotice
              ? 'bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-500/30'
              : 'bg-error-container text-on-error-container border-error/20'
          }`}>
            <span className="material-symbols-outlined text-xl shrink-0 mt-0.5">
              {isPendingNotice ? 'hourglass_top' : 'error'}
            </span>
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
          
          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block font-label-bold text-label-bold text-on-surface">
                Password
              </label>
              <button
                type="button"
                onClick={() => setShowForgotPassword(true)}
                className="text-xs font-label-bold text-primary hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <Input
              name="password"
              type="password"
              icon="key"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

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

        {/* Forgot Password Modal */}
        {showForgotPassword && (
          <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-surface-bright rounded-[28px] border border-outline-variant/40 p-6 md:p-8 max-w-sm w-full shadow-2xl text-center animate-in fade-in zoom-in duration-200">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary mx-auto mb-3">
                <span className="material-symbols-outlined text-2xl">mark_email_read</span>
              </div>
              <h3 className="font-display-md text-lg font-bold text-primary mb-2">
                Reset Password
              </h3>
              <p className="font-body-xs text-xs text-on-surface-variant mb-4">
                Enter your registered email address to receive password reset instructions.
              </p>

              {resetMessage ? (
                <div className="p-3 bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs mb-4">
                  {resetMessage}
                </div>
              ) : (
                <form onSubmit={handleForgotPassword} className="space-y-4">
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    icon="mail"
                    defaultValue={email}
                    required
                  />
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="w-1/2"
                      onClick={() => setShowForgotPassword(false)}
                    >
                      Cancel
                    </Button>
                    <Button type="submit" variant="primary" size="sm" className="w-1/2">
                      Send Instructions
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}