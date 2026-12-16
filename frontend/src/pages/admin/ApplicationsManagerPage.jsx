import { useEffect, useState, useCallback } from 'react';
import { FileText, Loader2, Search, ExternalLink } from 'lucide-react';
import { fetchAdminApplications, updateAdminApplicationStatus } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';

const STATUS_OPTIONS = ['New', 'Reviewed', 'Shortlisted', 'Rejected'];

const STATUS_STYLES = {
  New: 'bg-blue-50 text-blue-700 border-blue-200',
  Reviewed: 'bg-amber-50 text-amber-700 border-amber-200',
  Shortlisted: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-red-50 text-red-700 border-red-200',
};

const toDate = (value) => (typeof value?.toDate === 'function' ? value.toDate() : new Date(value));

export default function ApplicationsManagerPage() {
  const { showToast } = useToast();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  const loadApplications = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetchAdminApplications();
      const data = res?.data ?? res ?? [];
      setApplications(Array.isArray(data) ? data : []);
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to load job applications', 'error');
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    loadApplications();
  }, [loadApplications]);

  const handleStatusChange = async (id, nextStatus) => {
    setUpdatingId(id);
    try {
      await updateAdminApplicationStatus(id, nextStatus);
      setApplications((prev) =>
        prev.map((app) => (app.id === id ? { ...app, status: nextStatus } : app))
      );
      showToast('Application status updated', 'success');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to update status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const filtered = applications.filter((app) => {
    const matchesStatus = !statusFilter || app.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchesSearch =
      !q ||
      [app.full_name, app.email, app.phone, app.Career?.title]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#101D35]">Job Applications</h1>
        <p className="mt-1 text-sm text-[#697586]">
          Review candidate applications, download resumes, and manage hiring status.
        </p>
      </div>

      <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative w-full sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search candidate or role..."
            className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
        >
          <option value="">All Statuses</option>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex items-center justify-center py-16 text-sm text-[#697586]">
            <Loader2 className="mr-2 h-5 w-5 animate-spin text-[#174A78]" />
            Loading applications...
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#697586]">
            No job applications found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-[#F4F6F9] text-xs font-semibold uppercase tracking-wider text-[#697586]">
                <tr>
                  <th className="px-4 py-3.5">Applicant</th>
                  <th className="px-4 py-3.5">Position</th>
                  <th className="px-4 py-3.5">Contact</th>
                  <th className="px-4 py-3.5">Resume</th>
                  <th className="px-4 py-3.5">Applied</th>
                  <th className="px-4 py-3.5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((app) => (
                  <tr key={app.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3.5">
                      <div className="font-semibold text-[#101D35]">{app.full_name}</div>
                      {app.cover_letter && (
                        <p className="mt-0.5 line-clamp-1 max-w-xs text-xs text-[#697586]">
                          {app.cover_letter}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-[#1C2635]">
                      {app.Career?.title || `Job #${app.career_id}`}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#697586]">
                      <div>{app.email}</div>
                      <div>{app.phone || '—'}</div>
                    </td>
                    <td className="px-4 py-3.5">
                      {app.resume_url ? (
                        <a
                          href={app.resume_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-[#174A78] hover:bg-slate-50"
                        >
                          <FileText className="h-3.5 w-3.5" />
                          View Resume
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ) : (
                        <span className="text-xs text-slate-400">No file</span>
                      )}
                    </td>
                    <td className="px-4 py-3.5 text-xs text-[#697586]">
                      {app.created_at ? toDate(app.created_at).toLocaleDateString() : '—'}
                    </td>
                    <td className="px-4 py-3.5">
                      <select
                        value={app.status || 'New'}
                        disabled={updatingId === app.id}
                        onChange={(e) => handleStatusChange(app.id, e.target.value)}
                        className={`rounded-full border px-2.5 py-1 text-xs font-semibold focus:outline-none ${
                          STATUS_STYLES[app.status] || STATUS_STYLES.New
                        }`}
                      >
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>
                            {s}
                          </option>
                        ))}
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
