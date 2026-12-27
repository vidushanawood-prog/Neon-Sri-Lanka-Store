import type { StoreApp } from '../types/app';

export const HERO_BANNER_IMAGE = '/src/assets/images/hero_neon_store_1798345497414.jpg';

export const SAMPLE_APPS: StoreApp[] = [
  {
    id: 'radiosphere',
    name: 'RadioSphere',
    iconUrl: '/src/assets/images/icon_radiosphere_1798345495183.jpg',
    downloadUrl: 'https://radio.garden',
    version: '2.4.1',
    category: 'Media',
    platform: 'Web',
    size: 'Web App',
    description:
      'Stream live Sri Lankan FM stations and international radio feeds with crystal-clear audio, quick station favorites, and a distraction-free dark glass player built for desktop and mobile browsers.',
    installNote:
      'Opens directly in your browser. Tip: choose "Add to Home Screen" in Chrome or Safari to run RadioSphere like a native app.',
    featured: true,
    authorUid: 'sample-catalog',
    createdAtMs: 1735200000000,
    updatedAtMs: 1735200000000,
    isSample: true,
  },
  {
    id: 'neon-world-clock',
    name: 'Neon World Clock',
    iconUrl: '/src/assets/images/icon_world_clock_1798345496353.jpg',
    downloadUrl: 'https://time.is',
    version: '1.9.0',
    category: 'Web Apps',
    platform: 'Web',
    size: 'Web App',
    description:
      'Precision multi-timezone desk clock pairing Colombo (IST/SLST) with global developer and trading hubs. Features smooth sweeping dials, tabular readouts, and instant meeting-hour comparisons.',
    installNote:
      'Runs smoothly in any modern browser with zero installation or permissions required.',
    featured: true,
    authorUid: 'sample-catalog',
    createdAtMs: 1735100000000,
    updatedAtMs: 1735100000000,
    isSample: true,
  },
  {
    id: 'aviator-game',
    name: 'Aviator Game',
    iconUrl: '/src/assets/images/icon_aviator_game_1798345499333.jpg',
    downloadUrl: 'https://www.mediafire.com/',
    version: '3.1.2',
    category: 'Games',
    platform: 'Android APK',
    size: '38 MB',
    description:
      'High-speed arcade flight timing game engineered for crisp 60fps Android play. Features sleek dark-mode visuals, responsive touch controls, offline practice rounds, and instant score tracking.',
    installNote:
      'Download the Android APK, open it from your Downloads tray, and confirm installation if prompted by Play Protect.',
    featured: true,
    authorUid: 'sample-catalog',
    createdAtMs: 1735000000000,
    updatedAtMs: 1735000000000,
    isSample: true,
  },
  {
    id: 'lankadocs-pro',
    name: 'LankaDocs Pro',
    iconUrl: '/src/assets/images/icon_lanka_pdf_1798345498197.jpg',
    downloadUrl: 'https://www.mediafire.com/',
    version: '4.2.0',
    category: 'PC Apps',
    platform: 'Windows EXE',
    size: '64 MB',
    description:
      'Lightweight Windows utility for merging, compressing, signing, and organizing PDF invoices and reports offline. Built for speed with batch drag-and-drop processing and Sinhala/Tamil Unicode font support.',
    installNote:
      'Run the signed Windows EXE setup file. Windows 10 and Windows 11 (64-bit) are supported.',
    featured: false,
    authorUid: 'sample-catalog',
    createdAtMs: 1734900000000,
    updatedAtMs: 1734900000000,
    isSample: true,
  },
  {
    id: 'pulsewave-studio',
    name: 'PulseWave Studio',
    iconUrl: '/src/assets/images/icon_beat_studio_1798345499727.jpg',
    downloadUrl: 'https://www.mediafire.com/',
    version: '2.0.4',
    category: 'Media',
    platform: 'Windows EXE',
    size: '52 MB',
    description:
      'Compact desktop equalizer and audio recorder tailored for podcasters, voiceovers, and late-night music playback. Includes 10-band EQ presets, noise floor cleanup, and lossless WAV export.',
    installNote:
      'Launch the installer after downloading. Audio presets are saved locally inside your user profile.',
    featured: false,
    authorUid: 'sample-catalog',
    createdAtMs: 1734800000000,
    updatedAtMs: 1734800000000,
    isSample: true,
  },
  {
    id: 'quicknet-sl-monitor',
    name: 'QuickNet SL',
    iconUrl: '',
    downloadUrl: 'https://www.mediafire.com/',
    version: '1.4.6',
    category: 'Android APK',
    platform: 'Android APK',
    size: '14 MB',
    description:
      'Minimal Android companion for checking ping stability, switching DNS profiles quickly, and monitoring daily mobile data usage across local Sri Lankan carriers without background bloat.',
    installNote:
      'Install the APK on Android 9 or newer. Optional notification-bar speed meter can be toggled in app settings.',
    featured: false,
    authorUid: 'sample-catalog',
    createdAtMs: 1734700000000,
    updatedAtMs: 1734700000000,
    isSample: true,
  },
];
