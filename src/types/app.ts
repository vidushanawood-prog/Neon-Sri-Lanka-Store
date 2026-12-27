export type AppCategory = 'Web Apps' | 'Android APK' | 'PC Apps' | 'Games' | 'Media';

export type FilterCategory = 'All' | AppCategory;

export type AppPlatform = 'Web' | 'Android APK' | 'Windows EXE';

export const APP_CATEGORIES: AppCategory[] = [
  'Web Apps',
  'Android APK',
  'PC Apps',
  'Games',
  'Media',
];

export const FILTER_CATEGORIES: FilterCategory[] = ['All', ...APP_CATEGORIES];

export const APP_PLATFORMS: AppPlatform[] = ['Web', 'Android APK', 'Windows EXE'];

export interface StoreApp {
  id: string;
  name: string;
  iconUrl: string;
  downloadUrl: string;
  version: string;
  category: AppCategory;
  platform: AppPlatform;
  size: string;
  description: string;
  installNote?: string;
  featured: boolean;
  authorUid: string;
  createdAtMs: number;
  updatedAtMs: number;
  isSample?: boolean;
}

export interface StoreAppFormValues {
  name: string;
  iconUrl: string;
  downloadUrl: string;
  version: string;
  category: AppCategory;
  platform: AppPlatform;
  size: string;
  description: string;
  installNote: string;
  featured: boolean;
}

export interface AdminCheckInput {
  uid: string | null | undefined;
  email: string | null | undefined;
  emailVerified: boolean | null | undefined;
  hasAdminDoc: boolean;
  configuredAdminEmail: string;
}
