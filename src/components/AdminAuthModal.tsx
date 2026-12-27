import { useEffect, useState, type FormEvent } from 'react';
import { signInWithEmailAndPassword, type User } from 'firebase/auth';
import { AlertCircle, Eye, EyeOff, Lock, LogOut, ShieldAlert, X } from 'lucide-react';
import { auth, CONFIGURED_ADMIN_EMAIL } from '../lib/firebase';

interface AdminAuthModalProps {
  isOpen: boolean;
  user: User | null;
  isAdmin: boolean;
  onClose: () => void;
  onSignOut: () => Promise<void>;
  onAuthSuccess: () => void;
}

function getFriendlyAuthError(code: string): string {
  switch (code) {
    case 'auth/invalid-email':
      return 'Enter a valid email address.';
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'Incorrect email or password.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Wait a moment and try again.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not enabled yet. Enable it in Firebase Console -> Authentication -> Sign-in method.';
    case 'auth/network-request-failed':
      return 'Network error. Check your connection and try again.';
    default:
      return 'Sign-in failed. Verify your credentials and try again.';
  }
}

export function AdminAuthModal({
  isOpen,
  user,
  isAdmin,
  onClose,
  onSignOut,
  onAuthSuccess,
}: AdminAuthModalProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isUnverifiedAdminEmail =
    Boolean(user?.email) &&
    user?.email?.toLowerCase() === CONFIGURED_ADMIN_EMAIL &&
    !user?.emailVerified &&
    !isAdmin;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    const cleanEmail = email.trim();
    if (!cleanEmail) {
      setError('Enter your admin email address.');
      return;
    }
    if (!password) {
      setError('Enter your password.');
      return;
    }

    setSubmitting(true);
    try {
      await signInWithEmailAndPassword(auth, cleanEmail, password);
      setPassword('');
      onAuthSuccess();
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      setError(getFriendlyAuthError(code));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-modal-title"
      onClick={onClose}
    >
      <div
        className="glass-panel-elevated w-full max-w-md rounded-3xl p-6 sm:p-8 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                user && !isAdmin
                  ? 'bg-rose-500/10 border-rose-500/25 text-rose-400'
                  : 'bg-cyan-400/10 border-cyan-400/25 text-cyan-300'
              }`}
            >
              {user && !isAdmin ? (
                <ShieldAlert className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Lock className="w-5 h-5" aria-hidden="true" />
              )}
            </div>
            <div>
              <h2
                id="admin-modal-title"
                className="font-display text-xl font-bold text-white"
              >
                {user && !isAdmin ? 'Access denied' : 'Admin Login'}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                {user && !isAdmin
                  ? 'Administrator privileges required'
                  : 'Manage Neon Sri Lanka Store listings'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close admin login"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {user && !isAdmin ? (
          <div className="space-y-5">
            <div className="rounded-2xl bg-rose-500/[0.07] border border-rose-500/25 p-4 text-sm text-rose-200 leading-relaxed">
              <p className="font-semibold text-rose-300 mb-1">
                Access denied — Admin only
              </p>
              <p className="text-xs text-rose-200/85">
                You are signed in as{' '}
                <strong className="font-medium text-white">{user.email}</strong>.{' '}
                {isUnverifiedAdminEmail
                  ? 'This email matches the configured admin account, but its email address is not verified yet (or no admins/{uid} record exists). Verify the email in Firebase Auth or add your UID to Firestore admins.'
                  : 'This account does not have permission to add, edit, or delete store apps.'}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
              >
                Back to Store
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onSignOut();
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.08] border border-white/[0.12] text-sm font-medium text-white hover:bg-white/[0.14] transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign out</span>
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Admin Email
              </label>
              <input
                id="admin-email"
                type="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={CONFIGURED_ADMIN_EMAIL}
                className="w-full h-11 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:bg-white/[0.06] focus:outline-none transition-colors"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="admin-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter admin password"
                  className="w-full h-11 pl-3.5 pr-11 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:bg-white/[0.06] focus:outline-none transition-colors"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 rounded-lg text-slate-400 hover:text-white cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-xl bg-rose-500/10 border border-rose-500/25 p-3 text-xs text-rose-200 leading-relaxed"
              >
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full h-11 rounded-xl bg-cyan-400 text-[#041316] text-sm font-semibold hover:bg-cyan-300 transition-colors cursor-pointer disabled:opacity-60"
            >
              {submitting ? 'Signing in…' : 'Sign in to Admin Dashboard'}
            </button>

            <p className="text-xs text-slate-500 text-center pt-1 leading-relaxed">
              Protected by Firebase Auth &amp; Firestore security rules. Only verified store administrators can modify listings.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
