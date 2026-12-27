import { useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { CONTACT_EMAIL, GMAIL_COMPOSE_URL } from '../utils/validation';

export function Footer() {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(CONTACT_EMAIL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Fallback copy method for restricted clipboard environments
      const textarea = document.createElement('textarea');
      textarea.value = CONTACT_EMAIL;
      textarea.setAttribute('readonly', '');
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      } finally {
        document.body.removeChild(textarea);
      }
    }
  };

  return (
    <footer className="mt-16 border-t border-white/[0.08] bg-[#06090c]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm">
        <p className="text-slate-400">
          Copyright © <span className="text-slate-200 font-medium">Vidusha Nawood</span>
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3 text-slate-400">
          <span>
            For contact:{' '}
            <a
              href={GMAIL_COMPOSE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-cyan-300 hover:text-cyan-200 underline underline-offset-4 decoration-cyan-400/40 hover:decoration-cyan-300 transition-colors"
              title="Open Gmail compose (or use email fallback)"
            >
              {CONTACT_EMAIL}
            </a>
          </span>

          <a
            href={`mailto:${CONTACT_EMAIL}`}
            aria-label="Open default mail app"
            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors whitespace-nowrap shrink-0"
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mail app</span>
          </a>

          <button
            type="button"
            onClick={handleCopyEmail}
            className="inline-flex items-center gap-1.5 h-8 px-3 rounded-lg bg-white/[0.04] border border-white/[0.08] text-xs font-medium text-slate-200 hover:text-white hover:bg-white/[0.09] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-300">Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy email</span>
              </>
            )}
          </button>
        </div>
      </div>
    </footer>
  );
}
