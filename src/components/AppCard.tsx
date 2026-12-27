import { ArrowUpRight, Download } from 'lucide-react';
import type { StoreApp } from '../types/app';
import {
  formatShortDescription,
  getPrimaryActionLabel,
  isValidDownloadUrl,
} from '../utils/validation';
import { AppIcon } from './AppIcon';

interface AppCardProps {
  app: StoreApp;
  onSelect: (app: StoreApp) => void;
}

export function AppCard({ app, onSelect }: AppCardProps) {
  const safeDownload = isValidDownloadUrl(app.downloadUrl) ? app.downloadUrl : '#';
  const actionLabel = getPrimaryActionLabel(app.platform);
  const isWeb = app.platform === 'Web';

  return (
    <article className="glass-panel group rounded-2xl p-5 flex flex-col h-full transition-all duration-200 hover:-translate-y-0.5 hover:border-cyan-400/30 hover:bg-[#101921]/85">
      {/* Clickable upper card area opens App Detail Modal */}
      <button
        type="button"
        onClick={() => onSelect(app)}
        aria-label={`View details for ${app.name}`}
        className="text-left flex-1 flex flex-col cursor-pointer focus-visible:outline-none"
      >
        <div className="flex items-start gap-4 mb-4">
          <AppIcon src={app.iconUrl} name={app.name} category={app.category} size="md" />
          <div className="min-w-0 flex-1 pt-0.5">
            <h3 className="font-display text-lg font-semibold text-white truncate group-hover:text-cyan-200 transition-colors">
              {app.name}
            </h3>
            <p className="text-xs text-slate-400 mt-1 flex items-center flex-wrap gap-x-1.5 gap-y-0.5 tabular-nums">
              <span className="font-mono text-slate-300">v{app.version}</span>
              <span aria-hidden="true">·</span>
              <span>{app.category}</span>
            </p>
            <p className="text-xs text-emerald-400/90 mt-0.5 font-medium">
              {app.platform}
              {app.featured && (
                <>
                  <span className="text-slate-600 mx-1.5" aria-hidden="true">·</span>
                  <span className="text-cyan-300">Featured</span>
                </>
              )}
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-300/90 leading-relaxed mb-5 flex-1">
          {formatShortDescription(app.description, 108)}
        </p>
      </button>

      {/* Action footer */}
      <div className="pt-3.5 border-t border-white/[0.07] flex items-center justify-between gap-3">
        <span className="text-xs text-slate-400 font-mono tabular-nums truncate">
          {app.size}
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onSelect(app)}
            className="h-9 px-3 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.07] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Details
          </button>

          <a
            href={safeDownload}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${actionLabel} ${app.name}`}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-cyan-400/12 border border-cyan-400/30 text-cyan-200 text-xs font-semibold hover:bg-cyan-400 hover:text-[#041316] hover:border-cyan-400 transition-colors whitespace-nowrap shrink-0"
          >
            {isWeb ? (
              <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Download className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{actionLabel}</span>
          </a>
        </div>
      </div>
    </article>
  );
}
