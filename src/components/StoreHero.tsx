import { ArrowUpRight } from 'lucide-react';
import { HERO_BANNER_IMAGE } from '../data/sampleApps';
import type { StoreApp } from '../types/app';
import { getPrimaryActionLabel } from '../utils/validation';

interface StoreHeroProps {
  featuredApp: StoreApp | null;
  totalApps: number;
  platformCount: number;
  onInspectFeatured: (app: StoreApp) => void;
  onBrowseCatalog: () => void;
}

export function StoreHero({
  featuredApp,
  totalApps,
  platformCount,
  onInspectFeatured,
  onBrowseCatalog,
}: StoreHeroProps) {
  return (
    <section
      aria-label="Storefront spotlight"
      className="relative overflow-hidden rounded-3xl border border-white/[0.09] bg-[#0b1116]"
    >
      {/* Background artwork with measured contrast scrim */}
      <img
        src={HERO_BANNER_IMAGE}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="absolute inset-0 w-full h-full object-cover object-right opacity-85"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-[#070b0e]/55 md:bg-transparent"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-[#070b0e] via-[#070b0e]/88 to-[#070b0e]/20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-[#070b0e]/85 via-transparent to-transparent"
      />

      <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-14 lg:px-12 lg:py-16 flex flex-col justify-between min-h-[290px] sm:min-h-[340px]">
        <div className="max-w-xl">
          <p className="text-xs sm:text-sm font-medium tracking-wide text-cyan-300/90 mb-3">
            {featuredApp ? `Featured release · ${featuredApp.category}` : 'Curated digital storefront'}
          </p>
          <h1
            className="font-display font-bold tracking-tight text-white leading-[1.08] mb-4"
            style={{
              fontSize: 'clamp(2rem, 3.8vw, 3.25rem)',
              textWrap: 'balance',
            }}
          >
            {featuredApp
              ? 'Built for speed, ready to install.'
              : 'Essential apps, games, and tools in one place.'}
          </h1>
          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg mb-7">
            Discover web apps, Android APKs, Windows tools, games, and media utilities published directly on Neon Sri Lanka Store.
          </p>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={
                featuredApp ? () => onInspectFeatured(featuredApp) : onBrowseCatalog
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-[#041316] text-sm font-semibold hover:bg-cyan-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>
                {featuredApp
                  ? `${getPrimaryActionLabel(featuredApp.platform)} ${featuredApp.name}`
                  : 'Browse Catalog'}
              </span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onBrowseCatalog}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.12] text-slate-100 text-sm font-medium hover:bg-white/[0.11] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Explore All Apps
            </button>
          </div>
        </div>

        <div className="mt-10 pt-5 border-t border-white/[0.09] flex flex-wrap items-center gap-x-8 gap-y-2 text-xs sm:text-sm text-slate-300 tabular-nums">
          <span>
            <strong className="text-white font-semibold">{totalApps}</strong> listed apps
          </span>
          <span>
            <strong className="text-white font-semibold">{platformCount}</strong> platforms
          </span>
          <span>Direct browser &amp; installer links</span>
        </div>
      </div>
    </section>
  );
}
