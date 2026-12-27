import { useState } from 'react';
import type { User } from 'firebase/auth';
import { LogOut, Search, ShieldCheck, X } from 'lucide-react';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  user: User | null;
  isAdmin: boolean;
  authLoading: boolean;
  onGoogleSignIn: () => void;
  onSignOut: () => void;
  onOpenAdmin: () => void;
  onResetHome: () => void;
}

export function Header({
  searchQuery,
  onSearchChange,
  user,
  isAdmin,
  authLoading,
  onGoogleSignIn,
  onSignOut,
  onOpenAdmin,
  onResetHome,
}: HeaderProps) {
  const [avatarError, setAvatarError] = useState(false);

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Account';
  const initials = displayName.slice(0, 1).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#070b0e]/85 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={onResetHome}
          className="flex items-center gap-2 sm:gap-2.5 text-left group whitespace-nowrap shrink-0 cursor-pointer"
          aria-label="Neon Sri Lanka Store home"
        >
          <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#0d161d] border border-cyan-400/25 flex items-center justify-center shrink-0 group-hover:border-cyan-300/50 transition-colors">
            <svg
              viewBox="0 0 24 24"
              className="w-4 h-4 sm:w-4.5 sm:h-4.5 text-cyan-300"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9L12 3z" />
              <path d="M12 12l8-4.5" className="text-emerald-400" stroke="currentColor" />
              <path d="M12 12v9" />
              <path d="M12 12L4 7.5" />
            </svg>
          </span>
          <span className="font-display text-[14px] sm:text-lg font-semibold tracking-tight text-white">
            Neon Sri Lanka <span className="text-cyan-300">Store</span>
          </span>
        </button>

        {/* Zone 2: Desktop Search Bar */}
        <div className="hidden md:flex flex-1 max-w-md relative">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search apps, games, APKs..."
            aria-label="Search store apps"
            className="w-full h-10 pl-10 pr-9 rounded-xl bg-white/[0.04] border border-white/[0.08] text-sm text-slate-100 placeholder:text-slate-500 focus:bg-white/[0.06] focus:border-cyan-400/50 focus:outline-none transition-colors"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Zone 3: Admin & Google Auth actions */}
        <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenAdmin}
            aria-label="Admin"
            title="Admin panel"
            className={`inline-flex items-center justify-center gap-1.5 h-9 w-9 sm:w-auto sm:px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
              isAdmin
                ? 'bg-emerald-500/12 border-emerald-400/35 text-emerald-300 hover:bg-emerald-500/20'
                : 'bg-white/[0.04] border-white/[0.09] text-slate-200 hover:bg-white/[0.08] hover:text-white'
            }`}
          >
            <ShieldCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Admin</span>
          </button>

          {user ? (
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <div className="flex items-center gap-2 h-9 px-1.5 sm:pr-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08]">
                {user.photoURL && !avatarError ? (
                  <img
                    src={user.photoURL}
                    alt={displayName}
                    referrerPolicy="no-referrer"
                    onError={() => setAvatarError(true)}
                    className="w-6 h-6 rounded-md object-cover shrink-0"
                  />
                ) : (
                  <span className="w-6 h-6 rounded-md bg-cyan-500/20 text-cyan-300 text-xs font-semibold flex items-center justify-center shrink-0">
                    {initials}
                  </span>
                )}
                <span className="hidden sm:inline text-xs font-medium text-slate-200 max-w-[110px] truncate">
                  {displayName}
                </span>
              </div>
              <button
                type="button"
                onClick={onSignOut}
                disabled={authLoading}
                aria-label="Sign out"
                title="Sign out"
                className="inline-flex items-center justify-center h-9 w-9 rounded-lg bg-white/[0.04] border border-white/[0.08] text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors shrink-0 cursor-pointer disabled:opacity-50"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={onGoogleSignIn}
              disabled={authLoading}
              className="inline-flex items-center gap-1.5 sm:gap-2 h-9 px-2.5 sm:px-4 rounded-lg bg-cyan-400 text-[#041316] text-xs sm:text-sm font-semibold hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
            >
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                <path
                  fill="currentColor"
                  d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27 3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10 5.35 0 9.25-3.67 9.25-9.09 0-1.15-.15-1.81-.15-1.81Z"
                />
              </svg>
              <span className="hidden sm:inline">Sign in with Google</span>
              <span className="sm:hidden">Sign in</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
