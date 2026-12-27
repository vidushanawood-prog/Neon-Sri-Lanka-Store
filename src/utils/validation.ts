import {
  APP_CATEGORIES,
  APP_PLATFORMS,
  type AdminCheckInput,
  type FilterCategory,
  type StoreApp,
  type StoreAppFormValues,
} from '../types/app';

export const MAX_ICON_URL_LENGTH = 250000;
export const MAX_DOWNLOAD_URL_LENGTH = 2048;
export const MAX_NAME_LENGTH = 80;
export const MIN_NAME_LENGTH = 2;
export const MAX_VERSION_LENGTH = 32;
export const MAX_SIZE_LENGTH = 32;
export const MIN_DESCRIPTION_LENGTH = 10;
export const MAX_DESCRIPTION_LENGTH = 2000;
export const MAX_INSTALL_NOTE_LENGTH = 500;

export const DEFAULT_ADMIN_EMAIL = 'vidushanawood@gmail.com';
export const CONTACT_EMAIL = 'vidushanawood@gmail.com';
export const GMAIL_COMPOSE_URL = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}`;

const SAFE_HTTP_URL_REGEX = /^https?:\/\/[^\s]+$/i;
const SAFE_LOCAL_ASSET_REGEX = /^\/src\/assets\/images\/[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/;
const SAFE_DATA_IMAGE_REGEX = /^data:image\/(png|jpeg|jpg|webp|gif);base64,[A-Za-z0-9+/=]+$/i;

export function isValidDownloadUrl(raw: string): boolean {
  const value = raw.trim();
  if (!value || value.length < 8 || value.length > MAX_DOWNLOAD_URL_LENGTH) {
    return false;
  }
  if (!SAFE_HTTP_URL_REGEX.test(value)) {
    return false;
  }
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function isValidIconUrl(raw: string): boolean {
  const value = raw.trim();
  if (value.length === 0) {
    return true;
  }
  if (value.length > MAX_ICON_URL_LENGTH) {
    return false;
  }
  if (SAFE_LOCAL_ASSET_REGEX.test(value)) {
    return true;
  }
  if (SAFE_DATA_IMAGE_REGEX.test(value)) {
    return true;
  }
  if (SAFE_HTTP_URL_REGEX.test(value)) {
    try {
      const parsed = new URL(value);
      return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
      return false;
    }
  }
  return false;
}

export interface FormValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof StoreAppFormValues, string>>;
  sanitized: StoreAppFormValues;
}

export function validateStoreAppForm(values: StoreAppFormValues): FormValidationResult {
  const sanitized: StoreAppFormValues = {
    name: values.name.trim(),
    iconUrl: values.iconUrl.trim(),
    downloadUrl: values.downloadUrl.trim(),
    version: values.version.trim(),
    category: values.category,
    platform: values.platform,
    size: values.size.trim(),
    description: values.description.trim(),
    installNote: values.installNote.trim(),
    featured: Boolean(values.featured),
  };

  const errors: Partial<Record<keyof StoreAppFormValues, string>> = {};

  if (sanitized.name.length < MIN_NAME_LENGTH) {
    errors.name = `App name must be at least ${MIN_NAME_LENGTH} characters.`;
  } else if (sanitized.name.length > MAX_NAME_LENGTH) {
    errors.name = `App name must be ${MAX_NAME_LENGTH} characters or fewer.`;
  }

  if (!isValidIconUrl(sanitized.iconUrl)) {
    if (sanitized.iconUrl.length > MAX_ICON_URL_LENGTH) {
      errors.iconUrl = 'Image data is too large for Firestore (keep under ~180 KB) or use an HTTPS URL.';
    } else {
      errors.iconUrl = 'Use a valid https:// image URL or a PNG/JPG/WebP/GIF data URL.';
    }
  }

  if (!isValidDownloadUrl(sanitized.downloadUrl)) {
    errors.downloadUrl = 'Enter a valid http:// or https:// download URL (e.g. MediaFire link).';
  }

  if (sanitized.version.length < 1 || sanitized.version.length > MAX_VERSION_LENGTH) {
    errors.version = `Version must be 1–${MAX_VERSION_LENGTH} characters (e.g. 1.0.0).`;
  }

  if (!APP_CATEGORIES.includes(sanitized.category)) {
    errors.category = 'Choose a valid category.';
  }

  if (!APP_PLATFORMS.includes(sanitized.platform)) {
    errors.platform = 'Choose a valid platform.';
  }

  if (sanitized.size.length < 1 || sanitized.size.length > MAX_SIZE_LENGTH) {
    errors.size = `Size must be 1–${MAX_SIZE_LENGTH} characters (e.g. 24 MB).`;
  }

  if (sanitized.description.length < MIN_DESCRIPTION_LENGTH) {
    errors.description = `Description must be at least ${MIN_DESCRIPTION_LENGTH} characters.`;
  } else if (sanitized.description.length > MAX_DESCRIPTION_LENGTH) {
    errors.description = `Description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`;
  }

  if (sanitized.installNote.length > MAX_INSTALL_NOTE_LENGTH) {
    errors.installNote = `Install note must be ${MAX_INSTALL_NOTE_LENGTH} characters or fewer.`;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    sanitized,
  };
}

export function isAuthorizedAdmin(input: AdminCheckInput): boolean {
  if (!input.uid) {
    return false;
  }
  if (input.hasAdminDoc) {
    return true;
  }
  const normalizedUserEmail = (input.email ?? '').trim().toLowerCase();
  const normalizedAdminEmail = input.configuredAdminEmail.trim().toLowerCase();
  return (
    normalizedUserEmail.length > 0 &&
    normalizedUserEmail === normalizedAdminEmail &&
    input.emailVerified === true
  );
}

export function filterStoreApps(
  apps: StoreApp[],
  query: string,
  category: FilterCategory
): StoreApp[] {
  const normalizedQuery = query.trim().toLowerCase();
  return apps.filter((app) => {
    const matchesCategory = category === 'All' || app.category === category;
    if (!matchesCategory) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const haystack = [
      app.name,
      app.description,
      app.category,
      app.platform,
      app.version,
    ]
      .join(' ')
      .toLowerCase();
    return haystack.includes(normalizedQuery);
  });
}

export function formatShortDescription(description: string, maxLength = 115): string {
  const clean = description.replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLength) {
    return clean;
  }
  const slice = clean.slice(0, maxLength);
  const lastSpace = slice.lastIndexOf(' ');
  const trimmed = lastSpace > maxLength * 0.6 ? slice.slice(0, lastSpace) : slice;
  return `${trimmed.replace(/[,.;:]+$/, '').trimEnd()}…`;
}

export function getDefaultInstallNote(platform: StoreApp['platform']): string {
  switch (platform) {
    case 'Android APK':
      return 'Download the APK, open it from your Downloads folder, and allow installs from this source when prompted by Android.';
    case 'Windows EXE':
      return 'Download the installer, double-click the .exe file to run setup, and click "More info -> Run anyway" if SmartScreen prompts.';
    case 'Web':
    default:
      return 'Click Launch to open the web application directly in a new browser tab. No local installation required.';
  }
}

export function getPrimaryActionLabel(platform: StoreApp['platform']): string {
  return platform === 'Web' ? 'Launch' : 'Download';
}

export function buildSlugId(name: string): string {
  const slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
  const suffix = Date.now().toString(36);
  return `${slug || 'app'}-${suffix}`;
}
