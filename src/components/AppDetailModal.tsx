import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy, Download, Info, X } from 'lucide-react';
import type { StoreApp } from '../types/app';
import {
  getDefaultInstallNote,
  isValidDownloadUrl,
} from '../utils/validation';
import { AppIcon } from './AppIcon';

interface AppDetailModalProps {
  app: StoreApp | null;
  onClose: () => void;
}

export function AppDetailModal({ app, onClose }: AppDetailModalProps) {
  const [linkCopied, setLinkCopied] = useState(false);

  useEffect(() => {
    setLinkCopied(false);
    if (!app) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [app, onClose]);

  if (!app) return null;

  const safeUrl = isValidDownloadUrl(app.downloadUrl) ? app.downloadUrl : '#';
  const installNote = app.installNote?.trim() || getDefaultInstallNote(app.platform);
  const isWeb = app.platform === 'Web';

  const handleCopyLink = async () => {
    if (safeUrl === '#') return;
    try {
      await navigator.clipboard.writeText(safeUrl);
      setLinkCopied(true);
      window.setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      setLinkCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="app-detail-title"
      onClick={onClose}
    >
      <div
        className="glass-panel-elevated w-full max-w-xl rounded-3xl overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 sm:p-8 max-h-[88vh] overflow-y-auto">
          <div className="flex items-start justify-between gap-4 mb-6">
            <div className="flex items-start gap-4 min-w-0">
              <AppIcon src={app.iconUrl} name={app.name} category={app.category} size="xl" />
              <div className="min-w-0 pt-1">
                <h2
                  id="app-detail-title"
                  className="font-display text-2xl font-bold text-white tracking-tight"
                >
                  {app.name}
                </h2>
                <p className="text-sm text-slate-400 mt-1 flex items-center flex-wrap gap-x-2">
                  <span>{app.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-emerald-400 font-medium">{app.platform}</span>
                  {app.featured && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-cyan-300 font-medium">Featured</span>
                    </>
                  )}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close app details"
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors shrink-0 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Unboxed specification row */}
          <dl className="grid grid-cols-3 gap-4 py-4 mb-6 border-y border-white/[0.08]">
            <div>
              <dt className="text-xs text-slate-400">Version</dt>
              <dd className="text-sm font-mono font-medium text-white mt-0.5 tabular-nums">
                v{app.version}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">File size</dt>
              <dd className="text-sm font-mono font-medium text-white mt-0.5 tabular-nums">
                {app.size}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Platform</dt>
              <dd className="text-sm font-medium text-white mt-0.5">
                {app.platform}
              </dd>
            </div>
          </dl>

          <div className="mb-6">
            <h3 className="text-sm font-semibold text-white mb-2">About this app</h3>
            <p className="text-sm text-slate-300 leading-relaxed whitespace-pre-line">
              {app.description}
            </p>
          </div>

          <div className="rounded-2xl bg-white/[0.03] border border-white/[0.08] p-4 mb-7 flex items-start gap-3">
            <Info className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <h4 className="text-xs font-semibold text-slate-200 mb-1">
                Quick install note
              </h4>
              <p className="text-xs text-slate-400 leading-relaxed">{installNote}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-sm font-medium text-slate-300 hover:text-white hover:bg-white/[0.07] transition-colors cursor-pointer"
            >
              Close
            </button>

            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.06] border border-white/[0.12] text-slate-100 text-sm font-medium hover:bg-white/[0.12] transition-colors whitespace-nowrap cursor-pointer"
            >
              {linkCopied ? (
                <>
                  <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span className="text-emerald-300">Link Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" aria-hidden="true" />
                  <span>Copy Link</span>
                </>
              )}
            </button>

            <a
              href={safeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-400 text-[#041316] text-sm font-semibold hover:bg-cyan-300 transition-colors whitespace-nowrap"
            >
              {isWeb ? (
                <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Download className="w-4 h-4" aria-hidden="true" />
              )}
              <span>{isWeb ? 'Launch App' : 'Download Now'}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
