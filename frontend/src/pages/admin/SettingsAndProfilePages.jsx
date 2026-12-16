import { useEffect, useState } from 'react';
import { Save, Loader2, KeyRound, ShieldCheck } from 'lucide-react';
import { fetchAdminSettings, updateAdminSettings, adminChangePassword, randomizeAllDocumentIds } from '../../api/adminApi';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

const SETTINGS_FIELDS = [
  { key: 'company_name', label: 'Company Name' },
  { key: 'tagline', label: 'Tagline' },
  { key: 'primary_phone', label: 'Primary Phone' },
  { key: 'secondary_phone', label: 'Secondary Phone' },
  { key: 'primary_email', label: 'Primary Email', type: 'email' },
  { key: 'sales_email', label: 'Sales / Enquiry Email', type: 'email' },
  { key: 'address', label: 'Factory & Office Address', type: 'textarea' },
  { key: 'working_hours', label: 'Working Hours' },
  { key: 'linkedin_url', label: 'LinkedIn URL' },
  { key: 'youtube_url', label: 'YouTube URL' },
  { key: 'facebook_url', label: 'Facebook URL' },
];

export function WebsiteSettingsPage() {
  const { showToast } = useToast();
  const [settings, setSettings] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [migrating, setMigrating] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetchAdminSettings();
        const data = res?.data ?? res ?? {};
        if (Array.isArray(data)) {
          const mapped = {};
          data.forEach((row) => {
            if (row.setting_key) mapped[row.setting_key] = row.setting_value ?? '';
          });
          setSettings(mapped);
        } else {
          setSettings(data);
        }
      } catch (err) {
        showToast(err?.response?.data?.message || 'Failed to load website settings', 'error');
      } finally {
        setLoading(false);
      }
    })();
  }, [showToast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateAdminSettings(settings);
      showToast('Website settings updated successfully', 'success');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to save settings', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRandomizeIds = async () => {
    setMigrating(true);
    try {
      const res = await randomizeAllDocumentIds();
      const count = res?.data?.migratedCount ?? 0;
      if (count > 0) {
        showToast(`Randomized ${count} Firestore document IDs across collections.`, 'success');
      } else {
        showToast('All Firestore document IDs are already randomized.', 'success');
      }
    } catch (err) {
      showToast(err?.message || 'Failed to randomize document IDs', 'error');
    } finally {
      setMigrating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20 text-sm text-[#697586]">
        <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#174A78]" />
        Loading website settings...
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#101D35]">Website Settings</h1>
        <p className="mt-1 text-sm text-[#697586]">
          Manage contact details, address, and social links displayed across the public site.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="grid gap-5 md:grid-cols-2">
          {SETTINGS_FIELDS.map((f) => (
            <div key={f.key} className={f.type === 'textarea' ? 'md:col-span-2' : ''}>
              <label className="mb-1.5 block text-sm font-medium text-[#1C2635]">
                {f.label}
              </label>
              {f.type === 'textarea' ? (
                <textarea
                  rows={3}
                  value={settings[f.key] ?? ''}
                  onChange={(e) => setSettings((p) => ({ ...p, [f.key]: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
                />
              ) : (
                <input
                  type={f.type || 'text'}
                  value={settings[f.key] ?? ''}
                  onChange={(e) => setSettings((p) => ({ ...p, [f.key]: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
                />
              )}
            </div>
          ))}
        </div>

        <div className="mt-6 flex justify-end border-t border-slate-200 pt-4">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#101D35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174A78] disabled:opacity-50"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Settings
          </button>
        </div>
      </form>

      <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:flex-row sm:items-center">
        <div>
          <h2 className="text-base font-semibold text-[#101D35]">Firestore Document Security</h2>
          <p className="mt-1 text-sm text-[#697586]">
            Convert predictable document IDs (such as slugs or setting keys) into random Firestore IDs across all collections.
          </p>
        </div>
        <button
          type="button"
          onClick={handleRandomizeIds}
          disabled={migrating}
          className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-[#101D35] hover:bg-slate-50 disabled:opacity-50"
        >
          {migrating ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4 text-[#174A78]" />}
          Randomize Document IDs
        </button>
      </div>
    </div>
  );
}

export function AdminProfilePage() {
  const { admin } = useAuth();
  const { showToast } = useToast();
  const [form, setForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [saving, setSaving] = useState(false);

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    if (form.newPassword.length < 8) {
      showToast('New password must be at least 8 characters long', 'error');
      return;
    }
    if (form.newPassword !== form.confirmPassword) {
      showToast('New passwords do not match', 'error');
      return;
    }
    setSaving(true);
    try {
      await adminChangePassword({
        currentPassword: form.currentPassword,
        newPassword: form.newPassword,
      });
      showToast('Password updated successfully', 'success');
      setForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to change password', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#101D35]">Administrator Profile</h1>
        <p className="mt-1 text-sm text-[#697586]">
          Review your account details and update your security credentials.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#101D35] text-white">
              <ShieldCheck className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-[#101D35]">{admin?.full_name || 'Administrator'}</h2>
              <p className="text-sm text-[#697586]">{admin?.email}</p>
            </div>
          </div>

          <dl className="mt-6 space-y-3 border-t border-slate-100 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-[#697586]">Role</dt>
              <dd className="font-semibold uppercase text-[#101D35]">{admin?.role || 'admin'}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#697586]">Status</dt>
              <dd className="font-semibold text-emerald-600">Active</dd>
            </div>
          </dl>
        </div>

        <form
          onSubmit={handlePasswordSubmit}
          className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="mb-4 flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-[#174A78]" />
            <h2 className="text-lg font-bold text-[#101D35]">Change Password</h2>
          </div>

          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1C2635]">
                Current Password
              </label>
              <input
                type="password"
                required
                value={form.currentPassword}
                onChange={(e) => setForm((p) => ({ ...p, currentPassword: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1C2635]">
                New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={form.newPassword}
                onChange={(e) => setForm((p) => ({ ...p, newPassword: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-sm font-medium text-[#1C2635]">
                Confirm New Password
              </label>
              <input
                type="password"
                required
                minLength={8}
                value={form.confirmPassword}
                onChange={(e) => setForm((p) => ({ ...p, confirmPassword: e.target.value }))}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-[#101D35] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#174A78] disabled:opacity-50"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
