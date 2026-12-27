import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  writeBatch,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  buildFirestoreErrorInfo,
  CONFIGURED_ADMIN_EMAIL,
  db,
  handleFirestoreError,
  OperationType,
} from './firebase';
import { SAMPLE_APPS } from '../data/sampleApps';
import type { StoreApp, StoreAppFormValues } from '../types/app';
import {
  buildSlugId,
  isAuthorizedAdmin,
  validateStoreAppForm,
} from '../utils/validation';

const APPS_COLLECTION = 'apps';
const ADMINS_COLLECTION = 'admins';
const CATALOG_LIMIT = 60;

function toMillis(value: unknown): number {
  if (value instanceof Timestamp) {
    return value.toMillis();
  }
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === 'string') {
    const parsed = Date.parse(value);
    if (!Number.isNaN(parsed)) return parsed;
  }
  return Date.now();
}

function mapDocToStoreApp(id: string, data: Record<string, unknown>): StoreApp {
  return {
    id,
    name: typeof data.name === 'string' ? data.name : 'Untitled App',
    iconUrl: typeof data.iconUrl === 'string' ? data.iconUrl : '',
    downloadUrl: typeof data.downloadUrl === 'string' ? data.downloadUrl : '',
    version: typeof data.version === 'string' ? data.version : '1.0.0',
    category: (data.category as StoreApp['category']) || 'Web Apps',
    platform: (data.platform as StoreApp['platform']) || 'Web',
    size: typeof data.size === 'string' ? data.size : 'Web App',
    description: typeof data.description === 'string' ? data.description : '',
    installNote: typeof data.installNote === 'string' ? data.installNote : '',
    featured: Boolean(data.featured),
    authorUid: typeof data.authorUid === 'string' ? data.authorUid : '',
    createdAtMs: toMillis(data.createdAt),
    updatedAtMs: toMillis(data.updatedAt),
  };
}

export function subscribeToStoreApps(
  onData: (apps: StoreApp[]) => void,
  onError: (message: string) => void
): Unsubscribe {
  const appsQuery = query(
    collection(db, APPS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(CATALOG_LIMIT)
  );

  return onSnapshot(
    appsQuery,
    (snapshot) => {
      const items: StoreApp[] = snapshot.docs.map((snap) =>
        mapDocToStoreApp(snap.id, snap.data() as Record<string, unknown>)
      );
      onData(items);
    },
    (error) => {
      const info = buildFirestoreErrorInfo(error, OperationType.LIST, APPS_COLLECTION);
      console.error('Firestore Error: ', JSON.stringify(info));
      onError(info.error);
    }
  );
}

export async function checkUserIsAdmin(
  uid: string | null | undefined,
  email: string | null | undefined,
  emailVerified: boolean | null | undefined
): Promise<boolean> {
  if (!uid) return false;
  if (
    isAuthorizedAdmin({
      uid,
      email,
      emailVerified,
      hasAdminDoc: false,
      configuredAdminEmail: CONFIGURED_ADMIN_EMAIL,
    })
  ) {
    return true;
  }

  const adminPath = `${ADMINS_COLLECTION}/${uid}`;
  try {
    const snap = await getDoc(doc(db, ADMINS_COLLECTION, uid));
    return isAuthorizedAdmin({
      uid,
      email,
      emailVerified,
      hasAdminDoc: snap.exists(),
      configuredAdminEmail: CONFIGURED_ADMIN_EMAIL,
    });
  } catch {
    return false;
  }
}

export async function createStoreApp(values: StoreAppFormValues): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as an administrator to add an app.');
  }
  const { valid, errors, sanitized } = validateStoreAppForm(values);
  if (!valid) {
    const firstError = Object.values(errors)[0] || 'Invalid app details.';
    throw new Error(firstError);
  }

  const id = buildSlugId(sanitized.name);
  const path = `${APPS_COLLECTION}/${id}`;
  try {
    await setDoc(doc(db, APPS_COLLECTION, id), {
      name: sanitized.name,
      iconUrl: sanitized.iconUrl,
      downloadUrl: sanitized.downloadUrl,
      version: sanitized.version,
      category: sanitized.category,
      platform: sanitized.platform,
      size: sanitized.size,
      description: sanitized.description,
      installNote: sanitized.installNote,
      featured: sanitized.featured,
      authorUid: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateStoreApp(
  appId: string,
  values: StoreAppFormValues
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as an administrator to update an app.');
  }
  const { valid, errors, sanitized } = validateStoreAppForm(values);
  if (!valid) {
    const firstError = Object.values(errors)[0] || 'Invalid app details.';
    throw new Error(firstError);
  }

  const path = `${APPS_COLLECTION}/${appId}`;
  try {
    await updateDoc(doc(db, APPS_COLLECTION, appId), {
      name: sanitized.name,
      iconUrl: sanitized.iconUrl,
      downloadUrl: sanitized.downloadUrl,
      version: sanitized.version,
      category: sanitized.category,
      platform: sanitized.platform,
      size: sanitized.size,
      description: sanitized.description,
      installNote: sanitized.installNote,
      featured: sanitized.featured,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteStoreApp(appId: string): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as an administrator to delete an app.');
  }
  const path = `${APPS_COLLECTION}/${appId}`;
  try {
    await deleteDoc(doc(db, APPS_COLLECTION, appId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function seedSampleAppsToFirestore(): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) {
    throw new Error('You must be signed in as an administrator to seed sample apps.');
  }
  try {
    const batch = writeBatch(db);
    SAMPLE_APPS.forEach((sample) => {
      const ref = doc(db, APPS_COLLECTION, sample.id);
      batch.set(ref, {
        name: sample.name,
        iconUrl: sample.iconUrl,
        downloadUrl: sample.downloadUrl,
        version: sample.version,
        category: sample.category,
        platform: sample.platform,
        size: sample.size,
        description: sample.description,
        installNote: sample.installNote ?? '',
        featured: sample.featured,
        authorUid: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    });
    await batch.commit();
    return SAMPLE_APPS.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, APPS_COLLECTION);
  }
}
