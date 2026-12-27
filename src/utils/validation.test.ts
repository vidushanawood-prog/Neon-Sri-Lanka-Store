import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSlugId,
  filterStoreApps,
  formatShortDescription,
  isAuthorizedAdmin,
  isValidDownloadUrl,
  isValidIconUrl,
  validateStoreAppForm,
  MAX_ICON_URL_LENGTH,
} from './validation';
import type { StoreApp, StoreAppFormValues } from '../types/app';

const sampleApps: StoreApp[] = [
  {
    id: 'radiosphere',
    name: 'RadioSphere',
    iconUrl: '/src/assets/images/icon_radiosphere_1798345495183.jpg',
    downloadUrl: 'https://www.mediafire.com/file/radiosphere-example',
    version: '2.4.1',
    category: 'Media',
    platform: 'Web',
    size: 'Web App',
    description: 'Live global and Sri Lankan internet radio streaming.',
    featured: true,
    authorUid: 'admin-1',
    createdAtMs: 1000,
    updatedAtMs: 1000,
  },
  {
    id: 'aviator-game',
    name: 'Aviator Game',
    iconUrl: '/src/assets/images/icon_aviator_game_1798345499333.jpg',
    downloadUrl: 'https://www.mediafire.com/file/aviator-apk',
    version: '1.8.0',
    category: 'Games',
    platform: 'Android APK',
    size: '34 MB',
    description: 'Fast-paced arcade multiplier flight challenge.',
    featured: false,
    authorUid: 'admin-1',
    createdAtMs: 900,
    updatedAtMs: 900,
  },
];

test('isValidDownloadUrl accepts http/https and rejects javascript/data schemes', () => {
  assert.equal(isValidDownloadUrl('https://www.mediafire.com/file/abc123/app.apk'), true);
  assert.equal(isValidDownloadUrl('http://example.com/app.exe'), true);
  assert.equal(isValidDownloadUrl('javascript:alert(1)'), false);
  assert.equal(isValidDownloadUrl('data:text/html,<script>alert(1)</script>'), false);
  assert.equal(isValidDownloadUrl('ftp://files.example.com/app.zip'), false);
  assert.equal(isValidDownloadUrl(''), false);
});

test('isValidIconUrl accepts empty, https, local generated assets, and safe base64 images', () => {
  assert.equal(isValidIconUrl(''), true);
  assert.equal(isValidIconUrl('https://cdn.example.com/icon.png'), true);
  assert.equal(isValidIconUrl('/src/assets/images/icon_radiosphere_1798345495183.jpg'), true);
  assert.equal(isValidIconUrl('data:image/png;base64,iVBORw0KGgo='), true);
  assert.equal(isValidIconUrl('data:image/svg+xml;base64,PHN2Zz4='), false);
  assert.equal(isValidIconUrl('javascript:alert(1)'), false);
  assert.equal(isValidIconUrl(`https://example.com/${'a'.repeat(MAX_ICON_URL_LENGTH)}`), false);
});

test('validateStoreAppForm accepts valid payloads and blocks invalid entries', () => {
  const validPayload: StoreAppFormValues = {
    name: 'Neon World Clock',
    iconUrl: 'https://example.com/clock.png',
    downloadUrl: 'https://example.com/clock',
    version: '1.2.0',
    category: 'Web Apps',
    platform: 'Web',
    size: 'Web App',
    description: 'Precision multi-timezone desk clock with dark glass styling.',
    installNote: 'Launch directly in browser.',
    featured: true,
  };
  const ok = validateStoreAppForm(validPayload);
  assert.equal(ok.valid, true);
  assert.deepEqual(ok.errors, {});

  const bad = validateStoreAppForm({
    ...validPayload,
    name: 'A',
    downloadUrl: 'javascript:void(0)',
    description: 'short',
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.name);
  assert.ok(bad.errors.downloadUrl);
  assert.ok(bad.errors.description);
});

test('isAuthorizedAdmin enforces verified email or admins doc', () => {
  assert.equal(
    isAuthorizedAdmin({
      uid: 'u1',
      email: 'vidushanawood@gmail.com',
      emailVerified: true,
      hasAdminDoc: false,
      configuredAdminEmail: 'vidushanawood@gmail.com',
    }),
    true
  );
  assert.equal(
    isAuthorizedAdmin({
      uid: 'u2',
      email: 'vidushanawood@gmail.com',
      emailVerified: false,
      hasAdminDoc: false,
      configuredAdminEmail: 'vidushanawood@gmail.com',
    }),
    false
  );
  assert.equal(
    isAuthorizedAdmin({
      uid: 'u3',
      email: 'normal@gmail.com',
      emailVerified: true,
      hasAdminDoc: false,
      configuredAdminEmail: 'vidushanawood@gmail.com',
    }),
    false
  );
  assert.equal(
    isAuthorizedAdmin({
      uid: 'u4',
      email: 'other@gmail.com',
      emailVerified: false,
      hasAdminDoc: true,
      configuredAdminEmail: 'vidushanawood@gmail.com',
    }),
    true
  );
  assert.equal(
    isAuthorizedAdmin({
      uid: null,
      email: 'vidushanawood@gmail.com',
      emailVerified: true,
      hasAdminDoc: true,
      configuredAdminEmail: 'vidushanawood@gmail.com',
    }),
    false
  );
});

test('filterStoreApps filters accurately by category and search query', () => {
  assert.equal(filterStoreApps(sampleApps, '', 'All').length, 2);
  assert.equal(filterStoreApps(sampleApps, 'radio', 'All').length, 1);
  assert.equal(filterStoreApps(sampleApps, '', 'Games')[0].id, 'aviator-game');
  assert.equal(filterStoreApps(sampleApps, 'radio', 'Games').length, 0);
});

test('formatShortDescription and buildSlugId return safe predictable strings', () => {
  assert.equal(formatShortDescription('Short text', 50), 'Short text');
  assert.equal(
    formatShortDescription('Stream live Sri Lankan stations and international radio feeds', 35),
    'Stream live Sri Lankan stations…'
  );
  assert.ok(formatShortDescription('x'.repeat(120), 40).endsWith('…'));
  assert.match(buildSlugId('Neon Sri Lanka App!'), /^[a-z0-9-]+$/);
});
