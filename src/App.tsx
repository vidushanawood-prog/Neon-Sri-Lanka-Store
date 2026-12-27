import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import { CheckCircle2, AlertCircle, Search, X } from 'lucide-react';
import { auth, googleProvider } from './lib/firebase';
import { checkUserIsAdmin, subscribeToStoreApps } from './lib/appsService';
import { SAMPLE_APPS } from './data/sampleApps';
import { FILTER_CATEGORIES, type FilterCategory, type StoreApp } from './types/app';
import { filterStoreApps } from './utils/validation';
import { Header } from './components/Header';
import { StoreHero } from './components/StoreHero';
import { AppCard } from './components/AppCard';
import { AppDetailModal } from './components/AppDetailModal';
import { AdminAuthModal } from './components/AdminAuthModal';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';

interface ToastState {
  message: string;
  tone: 'success' | 'error';
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);

  const [firestoreApps, setFirestoreApps] = useState<StoreApp[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<FilterCategory>('All');
  const [selectedApp, setSelectedApp] = useState<StoreApp | null>(null);

  const [view, setView] = useState<'store' | 'admin'>('store');
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [toast, setToast] = useState<ToastState | null>(null);

  const catalogSectionRef = useRef<HTMLElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((message: string, tone: 'success' | 'error' = 'success') => {
    setToast({ message, tone });
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 3800);
  }, []);

  // Auth listener & admin privilege check
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        setView((prev) => (prev === 'admin' ? 'store' : prev));
        return;
      }

      const adminStatus = await checkUserIsAdmin(
        nextUser.uid,
        nextUser.email,
        nextUser.emailVerified
      );
      setIsAdmin(adminStatus);
      setAuthReady(true);
      if (!adminStatus) {
        setView((prev) => (prev === 'admin' ? 'store' : prev));
      }
    });
    return () => unsubscribe();
  }, []);

  // Live Firestore public catalog listener
  useEffect(() => {
    const unsubscribe = subscribeToStoreApps(
      (items) => {
        setFirestoreApps(items);
        setCatalogError(null);
        setCatalogLoading(false);
      },
      (errMessage) => {
        setCatalogError(errMessage);
        setCatalogLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

  const usingSampleFallback = firestoreApps.length === 0;
  const visibleCatalog = usingSampleFallback ? SAMPLE_APPS : firestoreApps;

  const filteredApps = useMemo(
    () => filterStoreApps(visibleCatalog, searchQuery, activeCategory),
    [visibleCatalog, searchQuery, activeCategory]
  );

  const featuredApp = useMemo(
    () => visibleCatalog.find((app) => app.featured) ?? visibleCatalog[0] ?? null,
    [visibleCatalog]
  );

  const uniquePlatformCount = useMemo(
    () => new Set(visibleCatalog.map((app) => app.platform)).size,
    [visibleCatalog]
  );

  const handleGoogleSignIn = async () => {
    setAuthLoading(true);
    try {
      const credential = await signInWithPopup(auth, googleProvider);
      const name = credential.user.displayName || credential.user.email || 'Account';
      notify(`Signed in as ${name}.`, 'success');
    } catch (err) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: string }).code)
          : '';
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      if (code === 'auth/popup-blocked') {
        notify('Pop-up blocked by your browser. Allow pop-ups for this site and try again.', 'error');
      } else {
        notify('Google Sign-In failed. Check your Firebase Auth configuration.', 'error');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignOut = async () => {
    setAuthLoading(true);
    try {
      await signOut(auth);
      setView('store');
      setAdminModalOpen(false);
      notify('Signed out.', 'success');
    } catch {
      notify('Could not sign out. Try again.', 'error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleOpenAdmin = () => {
    if (user && isAdmin) {
      setView('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setAdminModalOpen(true);
  };

  const handleAdminAuthSuccess = async () => {
    const current = auth.currentUser;
    if (!current) return;
    const adminStatus = await checkUserIsAdmin(
      current.uid,
      current.email,
      current.emailVerified
    );
    setIsAdmin(adminStatus);
    if (adminStatus) {
      setAdminModalOpen(false);
      setView('admin');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      notify('Welcome to Admin Dashboard.', 'success');
    }
    // If not admin, modal remains open displaying "Access denied — Admin only".
  };

  const handleResetHome = () => {
    setView('store');
    setSearchQuery('');
    setActiveCategory('All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBrowseCatalog = () => {
    catalogSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#070b0e] text-slate-100">
      <Header
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          if (view !== 'store') setView('store');
        }}
        user={user}
        isAdmin={isAdmin}
        authLoading={authLoading || !authReady}
        onGoogleSignIn={handleGoogleSignIn}
        onSignOut={handleSignOut}
        onOpenAdmin={handleOpenAdmin}
        onResetHome={handleResetHome}
      />

      {/* Mobile Search Bar */}
      {view === 'store' && (
        <div className="md:hidden px-4 pt-3 pb-1 max-w-7xl mx-auto w-full">
          <div className="relative">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search apps, games, APKs..."
              aria-label="Search store apps"
              className="w-full h-10 pl-10 pr-9 rounded-xl bg-white/[0.05] border border-white/[0.09] text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1">
        {view === 'admin' && isAdmin && user ? (
          <AdminDashboard
            apps={firestoreApps}
            adminEmail={user.email || 'Admin'}
            onBackToStore={() => setView('store')}
            onSignOut={handleSignOut}
            onNotify={notify}
          />
        ) : (
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8 space-y-10">
            <StoreHero
              featuredApp={featuredApp}
              totalApps={visibleCatalog.length}
              platformCount={uniquePlatformCount}
              onInspectFeatured={(app) => setSelectedApp(app)}
              onBrowseCatalog={handleBrowseCatalog}
            />

            {/* Catalog & Category Filters */}
            <section
              ref={catalogSectionRef}
              aria-label="Application catalog"
              className="space-y-6 scroll-mt-24"
            >
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-2xl font-bold text-white tracking-tight">
                    App Catalog
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-400 mt-0.5 tabular-nums">
                    Showing {filteredApps.length} of {visibleCatalog.length} apps
                    {usingSampleFallback && !catalogLoading && (
                      <>
                        <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
                        <span className="text-slate-400">Preview catalog</span>
                      </>
                    )}
                  </p>
                </div>

                {/* Interactive Category Filter Segmented Control */}
                <div
                  role="tablist"
                  aria-label="Filter apps by category"
                  className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
                >
                  {FILTER_CATEGORIES.map((category) => {
                    const isActive = activeCategory === category;
                    return (
                      <button
                        key={category}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        onClick={() => setActiveCategory(category)}
                        className={`h-9 px-3.5 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                          isActive
                            ? 'bg-cyan-400/15 border-cyan-400/40 text-cyan-200'
                            : 'bg-white/[0.03] border-white/[0.07] text-slate-300 hover:bg-white/[0.07] hover:text-white'
                        }`}
                      >
                        {category}
                      </button>
                    );
                  })}
                </div>
              </div>

              {catalogError && (
                <div className="rounded-xl bg-amber-500/10 border border-amber-500/25 px-4 py-3 text-xs text-amber-200">
                  Live Firestore sync is temporarily unavailable; displaying the local starter catalog.
                </div>
              )}

              {catalogLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.from({ length: 6 }).map((_, idx) => (
                    <div
                      key={idx}
                      className="glass-panel rounded-2xl p-5 h-56 animate-pulse"
                      aria-hidden="true"
                    >
                      <div className="flex items-center gap-4 mb-5">
                        <div className="w-14 h-14 rounded-2xl bg-white/[0.06]" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 w-32 rounded bg-white/[0.07]" />
                          <div className="h-3 w-24 rounded bg-white/[0.05]" />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <div className="h-3 w-full rounded bg-white/[0.05]" />
                        <div className="h-3 w-4/5 rounded bg-white/[0.04]" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredApps.length === 0 ? (
                <div className="glass-panel rounded-3xl p-12 text-center">
                  <p className="font-display text-lg font-semibold text-white mb-1.5">
                    No matching apps found
                  </p>
                  <p className="text-sm text-slate-400 mb-6">
                    Try another search term or switch back to all categories.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setActiveCategory('All');
                    }}
                    className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-cyan-400 text-[#041316] text-sm font-semibold hover:bg-cyan-300 transition-colors cursor-pointer"
                  >
                    Clear filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredApps.map((app) => (
                    <AppCard
                      key={app.id}
                      app={app}
                      onSelect={(chosen) => setSelectedApp(chosen)}
                    />
                  ))}
                </div>
              )}
            </section>
          </main>
        )}
      </div>

      <Footer />

      {/* App Detail Modal */}
      <AppDetailModal
        app={selectedApp}
        onClose={() => setSelectedApp(null)}
      />

      {/* Protected Admin Login / Access Denied Modal */}
      <AdminAuthModal
        isOpen={adminModalOpen}
        user={user}
        isAdmin={isAdmin}
        onClose={() => setAdminModalOpen(false)}
        onSignOut={handleSignOut}
        onAuthSuccess={handleAdminAuthSuccess}
      />

      {/* Transient Notification Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-xl px-4 py-3 shadow-2xl border backdrop-blur-xl flex items-center gap-2.5 text-sm ${
            toast.tone === 'error'
              ? 'bg-[#1c1013]/95 border-rose-500/35 text-rose-100'
              : 'bg-[#0b1817]/95 border-emerald-400/35 text-emerald-100'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
          )}
          <span className="leading-snug">{toast.message}</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="Dismiss notification"
            className="ml-1 p-0.5 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
