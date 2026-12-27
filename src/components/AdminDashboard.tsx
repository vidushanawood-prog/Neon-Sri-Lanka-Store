import { useMemo, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import {
  ArrowLeft,
  Database,
  LogOut,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  APP_CATEGORIES,
  APP_PLATFORMS,
  type StoreApp,
  type StoreAppFormValues,
} from '../types/app';
import {
  createStoreApp,
  deleteStoreApp,
  seedSampleAppsToFirestore,
  updateStoreApp,
} from '../lib/appsService';
import {
  MAX_ICON_URL_LENGTH,
  validateStoreAppForm,
} from '../utils/validation';
import { AppCard } from './AppCard';
import { AppIcon } from './AppIcon';

interface AdminDashboardProps {
  apps: StoreApp[];
  adminEmail: string;
  onBackToStore: () => void;
  onSignOut: () => Promise<void>;
  onNotify: (message: string, tone?: 'success' | 'error') => void;
}

const EMPTY_FORM: StoreAppFormValues = {
  name: '',
  iconUrl: '',
  downloadUrl: '',
  version: '1.0.0',
  category: 'Web Apps',
  platform: 'Web',
  size: 'Web App',
  description: '',
  installNote: '',
  featured: false,
};

function getReadableErrorMessage(err: unknown): string {
  if (!(err instanceof Error)) return 'Operation failed.';
  try {
    const parsed = JSON.parse(err.message) as { error?: string };
    if (parsed?.error) return parsed.error;
  } catch {
    // Plain error message
  }
  return err.message;
}

export function AdminDashboard({
  apps,
  adminEmail,
  onBackToStore,
  onSignOut,
  onNotify,
}: AdminDashboardProps) {
  const [formValues, setFormValues] = useState<StoreAppFormValues>(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof StoreAppFormValues, string>>
  >({});
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [tableSearch, setTableSearch] = useState('');
  const [pendingDeleteId, setPendingDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [uploadNotice, setUploadNotice] = useState('');
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const filteredApps = useMemo(() => {
    const q = tableSearch.trim().toLowerCase();
    if (!q) return apps;
    return apps.filter(
      (a) =>
        a.name.toLowerCase().includes(q) ||
        a.category.toLowerCase().includes(q) ||
        a.platform.toLowerCase().includes(q)
    );
  }, [apps, tableSearch]);

  const previewApp: StoreApp = {
    id: editingId || 'preview',
    name: formValues.name.trim() || 'App Name Preview',
    iconUrl: formValues.iconUrl.trim(),
    downloadUrl: formValues.downloadUrl.trim() || 'https://example.com',
    version: formValues.version.trim() || '1.0.0',
    category: formValues.category,
    platform: formValues.platform,
    size: formValues.size.trim() || (formValues.platform === 'Web' ? 'Web App' : '24 MB'),
    description:
      formValues.description.trim() ||
      'A crisp description of what your app does and why users on Neon Sri Lanka Store will enjoy it.',
    installNote: formValues.installNote.trim(),
    featured: formValues.featured,
    authorUid: 'preview',
    createdAtMs: Date.now(),
    updatedAtMs: Date.now(),
  };

  const resetForm = () => {
    setFormValues(EMPTY_FORM);
    setEditingId(null);
    setFieldErrors({});
    setUploadNotice('');
  };

  const startEdit = (app: StoreApp) => {
    setEditingId(app.id);
    setFormValues({
      name: app.name,
      iconUrl: app.iconUrl,
      downloadUrl: app.downloadUrl,
      version: app.version,
      category: app.category,
      platform: app.platform,
      size: app.size,
      description: app.description,
      installNote: app.installNote ?? '',
      featured: app.featured,
    });
    setFieldErrors({});
    setUploadNotice('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleImageFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const allowedTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      setUploadNotice('Choose a PNG, JPG, WebP, or GIF image.');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      if (!result) return;
      if (result.length > MAX_ICON_URL_LENGTH) {
        setUploadNotice(
          'That image is too large for Firestore (keep under ~180 KB) or paste an HTTPS icon URL instead.'
        );
        return;
      }
      setFormValues((prev) => ({ ...prev, iconUrl: result }));
      setFieldErrors((prev) => ({ ...prev, iconUrl: undefined }));
      setUploadNotice(`Loaded ${file.name} (${Math.round(result.length / 1024)} KB encoded).`);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const result = validateStoreAppForm(formValues);
    if (!result.valid) {
      setFieldErrors(result.errors);
      onNotify('Please fix the highlighted fields before saving.', 'error');
      return;
    }

    setFieldErrors({});
    setSaving(true);
    try {
      if (editingId) {
        await updateStoreApp(editingId, result.sanitized);
        onNotify(`Updated "${result.sanitized.name}".`, 'success');
      } else {
        await createStoreApp(result.sanitized);
        onNotify(`Published "${result.sanitized.name}" to the store.`, 'success');
      }
      resetForm();
    } catch (err) {
      onNotify(getReadableErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (app: StoreApp) => {
    setDeletingId(app.id);
    try {
      await deleteStoreApp(app.id);
      if (editingId === app.id) {
        resetForm();
      }
      setPendingDeleteId(null);
      onNotify(`Deleted "${app.name}".`, 'success');
    } catch (err) {
      onNotify(getReadableErrorMessage(err), 'error');
    } finally {
      setDeletingId(null);
    }
  };

  const handleSeedSamples = async () => {
    setSeeding(true);
    try {
      const count = await seedSampleAppsToFirestore();
      onNotify(`Published ${count} starter apps to Firestore.`, 'success');
    } catch (err) {
      onNotify(getReadableErrorMessage(err), 'error');
    } finally {
      setSeeding(false);
    }
  };

  return (
    <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Dashboard Top Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-white/[0.08]">
        <div>
          <button
            type="button"
            onClick={onBackToStore}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-cyan-300 hover:text-cyan-200 mb-2 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Storefront</span>
          </button>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Admin Dashboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Signed in as <span className="text-slate-200 font-medium">{adminEmail}</span>
            <span className="mx-2 text-slate-600" aria-hidden="true">·</span>
            <span className="tabular-nums">{apps.length} live apps</span>
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {apps.length === 0 && (
            <button
              type="button"
              onClick={handleSeedSamples}
              disabled={seeding}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-emerald-500/15 border border-emerald-400/35 text-emerald-300 text-xs sm:text-sm font-semibold hover:bg-emerald-500/25 transition-colors whitespace-nowrap cursor-pointer disabled:opacity-60"
            >
              <Database className="w-4 h-4" aria-hidden="true" />
              <span>{seeding ? 'Publishing…' : 'Publish Starter Catalog'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-2 h-10 px-4 rounded-xl bg-white/[0.05] border border-white/[0.1] text-slate-200 text-xs sm:text-sm font-medium hover:bg-white/[0.1] transition-colors whitespace-nowrap cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {/* Main Split: Form + Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <section
          aria-label={editingId ? 'Edit app' : 'Add new app'}
          className="lg:col-span-7 glass-panel rounded-3xl p-6 sm:p-7"
        >
          <div className="flex items-center justify-between gap-3 mb-6">
            <h2 className="font-display text-lg font-semibold text-white">
              {editingId ? 'Edit App Listing' : 'Add New App'}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs font-medium text-slate-400 hover:text-white cursor-pointer"
              >
                Cancel edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="field-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  App Name *
                </label>
                <input
                  id="field-name"
                  type="text"
                  value={formValues.name}
                  onChange={(e) => setFormValues((p) => ({ ...p, name: e.target.value }))}
                  placeholder="RadioSphere"
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:outline-none"
                />
                {fieldErrors.name && (
                  <p className="text-xs text-rose-400 mt-1">{fieldErrors.name}</p>
                )}
              </div>

              <div>
                <label htmlFor="field-version" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Version *
                </label>
                <input
                  id="field-version"
                  type="text"
                  value={formValues.version}
                  onChange={(e) => setFormValues((p) => ({ ...p, version: e.target.value }))}
                  placeholder="1.0.0"
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm font-mono text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:outline-none"
                />
                {fieldErrors.version && (
                  <p className="text-xs text-rose-400 mt-1">{fieldErrors.version}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label htmlFor="field-category" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Category *
                </label>
                <select
                  id="field-category"
                  value={formValues.category}
                  onChange={(e) =>
                    setFormValues((p) => ({
                      ...p,
                      category: e.target.value as StoreAppFormValues['category'],
                    }))
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#0d141a] border border-white/[0.1] text-sm text-white focus:border-cyan-400/55 focus:outline-none"
                >
                  {APP_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="field-platform" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Platform *
                </label>
                <select
                  id="field-platform"
                  value={formValues.platform}
                  onChange={(e) =>
                    setFormValues((p) => ({
                      ...p,
                      platform: e.target.value as StoreAppFormValues['platform'],
                    }))
                  }
                  className="w-full h-10 px-3 rounded-xl bg-[#0d141a] border border-white/[0.1] text-sm text-white focus:border-cyan-400/55 focus:outline-none"
                >
                  {APP_PLATFORMS.map((plat) => (
                    <option key={plat} value={plat}>
                      {plat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="field-size" className="block text-xs font-medium text-slate-300 mb-1.5">
                  File Size *
                </label>
                <input
                  id="field-size"
                  type="text"
                  value={formValues.size}
                  onChange={(e) => setFormValues((p) => ({ ...p, size: e.target.value }))}
                  placeholder="24 MB or Web App"
                  className="w-full h-10 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm font-mono text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:outline-none"
                />
                {fieldErrors.size && (
                  <p className="text-xs text-rose-400 mt-1">{fieldErrors.size}</p>
                )}
              </div>
            </div>

            <div>
              <label htmlFor="field-download-url" className="block text-xs font-medium text-slate-300 mb-1.5">
                Download / Launch URL (MediaFire, APK, EXE, or Web) *
              </label>
              <input
                id="field-download-url"
                type="url"
                value={formValues.downloadUrl}
                onChange={(e) => setFormValues((p) => ({ ...p, downloadUrl: e.target.value }))}
                placeholder="https://www.mediafire.com/file/..."
                className="w-full h-10 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:outline-none"
              />
              {fieldErrors.downloadUrl && (
                <p className="text-xs text-rose-400 mt-1">{fieldErrors.downloadUrl}</p>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <label htmlFor="field-icon-url" className="text-xs font-medium text-slate-300">
                  App Icon URL or Base64 Data URL
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Upload small image</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  onChange={handleImageFileSelect}
                  className="hidden"
                />
              </div>
              <input
                id="field-icon-url"
                type="text"
                value={formValues.iconUrl}
                onChange={(e) => {
                  setUploadNotice('');
                  setFormValues((p) => ({ ...p, iconUrl: e.target.value }));
                }}
                placeholder="https://... or data:image/png;base64,... (optional)"
                className="w-full h-10 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:outline-none"
              />
              {uploadNotice && (
                <p className="text-xs text-slate-400 mt-1">{uploadNotice}</p>
              )}
              {fieldErrors.iconUrl && (
                <p className="text-xs text-rose-400 mt-1">{fieldErrors.iconUrl}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-description" className="block text-xs font-medium text-slate-300 mb-1.5">
                Description *
              </label>
              <textarea
                id="field-description"
                rows={4}
                value={formValues.description}
                onChange={(e) => setFormValues((p) => ({ ...p, description: e.target.value }))}
                placeholder="Describe features, highlights, and what makes this app useful..."
                className="w-full p-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:outline-none resize-y"
              />
              {fieldErrors.description && (
                <p className="text-xs text-rose-400 mt-1">{fieldErrors.description}</p>
              )}
            </div>

            <div>
              <label htmlFor="field-install-note" className="block text-xs font-medium text-slate-300 mb-1.5">
                Quick Install Note (optional)
              </label>
              <input
                id="field-install-note"
                type="text"
                value={formValues.installNote}
                onChange={(e) => setFormValues((p) => ({ ...p, installNote: e.target.value }))}
                placeholder="Leave blank to use default note for selected platform"
                className="w-full h-10 px-3.5 rounded-xl bg-white/[0.04] border border-white/[0.1] text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/55 focus:outline-none"
              />
              {fieldErrors.installNote && (
                <p className="text-xs text-rose-400 mt-1">{fieldErrors.installNote}</p>
              )}
            </div>

            <label className="flex items-center gap-3 pt-1 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formValues.featured}
                onChange={(e) => setFormValues((p) => ({ ...p, featured: e.target.checked }))}
                className="w-4 h-4 rounded accent-cyan-400"
              />
              <span className="text-sm text-slate-200">
                Mark as Featured release on storefront
              </span>
            </label>

            <div className="pt-3 flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-cyan-400 text-[#041316] text-sm font-semibold hover:bg-cyan-300 transition-colors cursor-pointer disabled:opacity-60"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>
                  {saving
                    ? 'Saving…'
                    : editingId
                    ? 'Save Changes'
                    : 'Publish App'}
                </span>
              </button>

              {editingId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="h-11 px-4 rounded-xl bg-white/[0.06] border border-white/[0.1] text-sm font-medium text-slate-200 hover:bg-white/[0.11] transition-colors cursor-pointer"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        {/* Live Preview Column */}
        <aside aria-label="Live card preview" className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold text-slate-300">
              Live Store Card Preview
            </h2>
            <span className="text-xs text-slate-500">Updates as you type</span>
          </div>
          <div className="max-w-sm">
            <AppCard app={previewApp} onSelect={() => {}} />
          </div>
        </aside>
      </div>

      {/* Existing Apps Table */}
      <section aria-label="Published apps" className="glass-panel rounded-3xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-semibold text-white">
              Published Apps
            </h2>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              {apps.length} records in Firestore collection <code className="font-mono text-slate-300">apps</code>
            </p>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={tableSearch}
              onChange={(e) => setTableSearch(e.target.value)}
              placeholder="Filter listings..."
              aria-label="Filter published apps"
              className="w-full h-9 pl-9 pr-3 rounded-lg bg-white/[0.04] border border-white/[0.09] text-xs text-white placeholder:text-slate-500 focus:border-cyan-400/50 focus:outline-none"
            />
          </div>
        </div>

        {filteredApps.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            {apps.length === 0
              ? 'No apps published to Firestore yet. Add one above or publish the starter catalog.'
              : 'No apps match your filter.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-white/[0.07] text-xs font-medium text-slate-400">
                  <th className="py-3.5 px-5">App</th>
                  <th className="py-3.5 px-4">Version</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">Platform</th>
                  <th className="py-3.5 px-4">Size</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] text-sm">
                {filteredApps.map((app) => (
                  <tr
                    key={app.id}
                    className="hover:bg-white/[0.025] transition-colors"
                  >
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3 min-w-[180px]">
                        <AppIcon
                          src={app.iconUrl}
                          name={app.name}
                          category={app.category}
                          size="sm"
                        />
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate">
                            {app.name}
                          </p>
                          {app.featured && (
                            <p className="text-xs text-cyan-300">Featured</p>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-300 tabular-nums whitespace-nowrap">
                      v{app.version}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-300 whitespace-nowrap">
                      {app.category}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-emerald-400 whitespace-nowrap">
                      {app.platform}
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-slate-400 tabular-nums whitespace-nowrap">
                      {app.size}
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      {pendingDeleteId === app.id ? (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleConfirmDelete(app)}
                            disabled={deletingId === app.id}
                            className="h-8 px-2.5 rounded-lg bg-rose-500/20 border border-rose-500/40 text-xs font-semibold text-rose-200 hover:bg-rose-500 hover:text-white transition-colors cursor-pointer"
                          >
                            {deletingId === app.id ? 'Deleting…' : 'Confirm'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(null)}
                            className="h-8 px-2.5 rounded-lg bg-white/[0.06] text-xs font-medium text-slate-300 hover:text-white transition-colors cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => startEdit(app)}
                            aria-label={`Edit ${app.name}`}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-medium text-slate-200 hover:bg-cyan-400/15 hover:border-cyan-400/35 hover:text-cyan-200 transition-colors cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setPendingDeleteId(app.id)}
                            aria-label={`Delete ${app.name}`}
                            className="inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-white/[0.05] border border-white/[0.08] text-xs font-medium text-slate-300 hover:bg-rose-500/15 hover:border-rose-500/35 hover:text-rose-300 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Delete</span>
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
