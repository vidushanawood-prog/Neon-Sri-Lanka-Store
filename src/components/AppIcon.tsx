import { useState } from 'react';
import { Gamepad2, Globe, Headphones, Monitor, Smartphone } from 'lucide-react';
import type { AppCategory } from '../types/app';
import { isValidIconUrl } from '../utils/validation';

interface AppIconProps {
  src: string;
  name: string;
  category: AppCategory;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AppIconProps['size']>, string> = {
  sm: 'w-10 h-10 rounded-xl',
  md: 'w-14 h-14 rounded-2xl',
  lg: 'w-16 h-16 rounded-2xl',
  xl: 'w-20 h-20 rounded-2xl',
};

const ICON_SIZE_CLASSES: Record<NonNullable<AppIconProps['size']>, string> = {
  sm: 'w-5 h-5',
  md: 'w-6 h-6',
  lg: 'w-7 h-7',
  xl: 'w-9 h-9',
};

function CategoryFallbackIcon({ category, className }: { category: AppCategory; className: string }) {
  switch (category) {
    case 'Games':
      return <Gamepad2 className={className} />;
    case 'Media':
      return <Headphones className={className} />;
    case 'Android APK':
      return <Smartphone className={className} />;
    case 'PC Apps':
      return <Monitor className={className} />;
    case 'Web Apps':
    default:
      return <Globe className={className} />;
  }
}

export function AppIcon({ src, name, category, size = 'md', className = '' }: AppIconProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const safeSrc = src && isValidIconUrl(src) ? src.trim() : '';
  const showImage = Boolean(safeSrc) && failedSrc !== safeSrc;

  return (
    <div
      className={`relative shrink-0 overflow-hidden bg-[#0e151b] border border-white/10 flex items-center justify-center ${SIZE_CLASSES[size]} ${className}`}
    >
      {showImage ? (
        <img
          src={safeSrc}
          alt={`${name} icon`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailedSrc(safeSrc)}
          className="w-full h-full object-cover"
        />
      ) : (
        <div
          className="w-full h-full flex items-center justify-center bg-gradient-to-br from-cyan-500/20 via-[#0e1820] to-emerald-500/20 text-cyan-300"
          aria-hidden="true"
        >
          <CategoryFallbackIcon category={category} className={ICON_SIZE_CLASSES[size]} />
        </div>
      )}
    </div>
  );
}
