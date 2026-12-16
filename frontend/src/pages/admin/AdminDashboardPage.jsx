import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Building2,
  CheckCircle2,
  Clock,
  Eye,
  Layers,
  MessageSquare,
  Package,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import { fetchAdminStats, fetchAdminAnalytics, runFirestoreInitialSeed } from '../../api/adminApi';
import { useToast } from '../../context/ToastContext';
import LoadingState from '../../components/common/LoadingState';
import ErrorState from '../../components/common/ErrorState';

const toDate = (value) => (typeof value?.toDate === 'function' ? value.toDate() : new Date(value));

export default function AdminDashboardPage() {
  const { showToast } = useToast();
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const [statsRes, analyticsRes] = await Promise.all([
        fetchAdminStats(),
        fetchAdminAnalytics().catch(() => null),
      ]);
      setStats(statsRes.data);
      setAnalytics(analyticsRes?.data || null);
    } catch (err) {
      setError(err.message || 'Unable to load dashboard statistics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSeedFirestore = async () => {
    setSeeding(true);
    try {
      const res = await runFirestoreInitialSeed();
      showToast({
        type: 'success',
        title: 'Firestore Seeded',
        message: `Synced ${res?.seededProducts || 22} products, categories, industries, and services to Cloud Firestore.`,
      });
      await load();
    } catch (err) {
      showToast({ type: 'error', title: 'Seed Failed', message: err?.message || 'Unable to seed Firestore.' });
    } finally {
      setSeeding(false);
    }
  };

  if (loading) return <LoadingState message="Loading live Cloud Firestore dashboard metrics..." />;
  if (error) return <ErrorState title="Dashboard Unavailable" message={error} onRetry={load} />;

  const cards = [
    { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'text-[#101D35]' },
    { label: 'Active Products', value: stats.activeProducts, icon: CheckCircle2, color: 'text-emerald-600' },
    { label: 'Total Categories', value: stats.totalCategories, icon: Layers, color: 'text-[#174A78]' },
    { label: 'Total Enquiries', value: stats.totalEnquiries, icon: MessageSquare, color: 'text-[#101D35]' },
    { label: 'New Enquiries', value: stats.newEnquiries, icon: Sparkles, color: 'text-[#F28C28]' },
    { label: 'In-Progress Enquiries', value: stats.inProgressEnquiries, icon: Clock, color: 'text-[#174A78]' },
    { label: 'Total Clients', value: stats.totalClients, icon: Building2, color: 'text-[#101D35]' },
    { label: 'Published Blogs', value: stats.publishedBlogs, icon: BookOpen, color: 'text-[#174A78]' },
  ];

  const maxCat = Math.max(1, ...(stats.productsByCategory || []).map((c) => c.count));
  const maxStatus = Math.max(1, ...(stats.enquiriesByStatus || []).map((s) => s.count));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#101D35]">Dashboard Overview</h1>
          <p className="text-sm text-[#697586] mt-1">
            Live metrics queried directly from Cloud Firestore.
          </p>
        </div>
        <button
          type="button"
          onClick={handleSeedFirestore}
          disabled={seeding}
          className="inline-flex items-center gap-2 rounded-lg bg-[#101D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#174A78] disabled:opacity-50 self-start sm:self-auto"
        >
          {seeding ? 'Syncing Firestore...' : 'Seed / Sync Initial Catalogue to Firestore'}
        </button>
      </div>

      {/* 8 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-xl border border-slate-200 p-5 shadow-card flex items-center justify-between"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#697586]">
                  {c.label}
                </p>
                <p className="mt-2 text-2xl font-extrabold text-[#101D35]">{c.value ?? 0}</p>
              </div>
              <div className={`p-3 rounded-xl bg-[#F4F6F9] ${c.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          );
        })}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
          <h2 className="text-base font-bold text-[#101D35]">Products by Category</h2>
          <div className="mt-5 space-y-3.5">
            {(stats.productsByCategory || []).map((cat) => (
              <div key={cat.name}>
                <div className="flex justify-between text-xs font-medium text-[#1C2635] mb-1">
                  <span>{cat.name}</span>
                  <span className="font-bold">{cat.count}</span>
                </div>
                <div className="h-2.5 w-full bg-[#F4F6F9] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#174A78] rounded-full transition-all"
                    style={{ width: `${Math.round((cat.count / maxCat) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
          <h2 className="text-base font-bold text-[#101D35]">Enquiries by Status</h2>
          {stats.enquiriesByStatus?.length > 0 ? (
            <div className="mt-5 space-y-3.5">
              {stats.enquiriesByStatus.map((item) => (
                <div key={item.status}>
                  <div className="flex justify-between text-xs font-medium text-[#1C2635] mb-1">
                    <span className="uppercase">{item.status.replace('_', ' ')}</span>
                    <span className="font-bold">{item.count}</span>
                  </div>
                  <div className="h-2.5 w-full bg-[#F4F6F9] rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#F28C28] rounded-full transition-all"
                      style={{ width: `${Math.round((item.count / maxStatus) * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="mt-6 text-sm text-[#697586]">No enquiries recorded yet.</p>
          )}
        </div>
      </div>

      {/* Analytics Section (Feature 8) */}
      {analytics && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#101D35] flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-[#F28C28]" />
                Website &amp; Enquiry Analytics
              </h2>
              <p className="text-xs text-[#697586] mt-0.5">
                Live MySQL metrics for monthly enquiry volume, popular products, and privacy-safe product views.
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-semibold text-emerald-700">
              <ShieldCheck className="w-3.5 h-3.5" /> Privacy-Controlled Tracking (No PII / DNT Honored)
            </span>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Monthly Enquiries */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card">
              <h3 className="text-sm font-bold text-[#101D35] mb-3">Monthly Enquiries (Last 6 Months)</h3>
              {(analytics.monthlyEnquiries || []).length === 0 ? (
                <p className="text-xs text-[#697586]">No monthly enquiry records yet.</p>
              ) : (
                <div className="space-y-2.5">
                  {analytics.monthlyEnquiries.map((m) => {
                    const maxM = Math.max(1, ...analytics.monthlyEnquiries.map((x) => x.count));
                    const pct = Math.round((m.count / maxM) * 100);
                    return (
                      <div key={m.month}>
                        <div className="flex justify-between text-xs mb-1">
                          <span className="font-medium text-[#1C2635]">{m.month}</span>
                          <span className="font-semibold text-[#101D35]">{m.count}</span>
                        </div>
                        <div className="h-2 rounded-full bg-[#F4F6F9] overflow-hidden">
                          <div className="h-full bg-[#174A78] rounded-full" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Popular Products by Enquiries */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card">
              <h3 className="text-sm font-bold text-[#101D35] mb-3">Popular Products (By Enquiries)</h3>
              {(analytics.popularProducts || []).length === 0 ? (
                <p className="text-xs text-[#697586]">No product enquiry data recorded yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-xs">
                  {analytics.popularProducts.map((p) => (
                    <li key={p.productName} className="py-2 flex items-center justify-between gap-2">
                      <span className="font-medium text-[#1C2635] truncate">{p.productName}</span>
                      <span className="rounded-full bg-orange-50 px-2 py-0.5 font-semibold text-[#F28C28] shrink-0">
                        {p.enquiries} enquiries
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Most Viewed Product Pages */}
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-card">
              <h3 className="text-sm font-bold text-[#101D35] mb-3 flex items-center gap-1.5">
                <Eye className="w-4 h-4 text-[#174A78]" /> Most Viewed Product Pages
              </h3>
              {(analytics.mostViewedProducts || []).length === 0 ? (
                <p className="text-xs text-[#697586]">No product view data recorded yet.</p>
              ) : (
                <ul className="divide-y divide-slate-100 text-xs">
                  {analytics.mostViewedProducts.map((p) => (
                    <li key={p.id} className="py-2 flex items-center justify-between gap-2">
                      <div className="truncate">
                        <p className="font-medium text-[#1C2635] truncate">{p.name}</p>
                        <p className="text-[11px] text-[#697586]">{p.category}</p>
                      </div>
                      <span className="rounded-full bg-blue-50 px-2.5 py-0.5 font-semibold text-[#174A78] shrink-0">
                        {p.viewCount} views
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Recent Enquiries */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h2 className="text-base font-bold text-[#101D35]">Recent Enquiries</h2>
          <Link to="/admin/enquiries" className="text-xs font-semibold text-[#174A78] hover:underline">
            View All Enquiries
          </Link>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F4F6F9] text-xs uppercase tracking-wider text-[#697586]">
              <tr>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {(stats.recentEnquiries || []).length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-sm text-[#697586]">
                    No recent enquiries found.
                  </td>
                </tr>
              ) : (
                stats.recentEnquiries.map((e) => (
                  <tr key={e.id} className="hover:bg-[#F4F6F9]/50">
                    <td className="py-3 px-4 font-mono text-xs font-semibold text-[#174A78]">
                      {e.reference_code}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#101D35]">{e.name}</p>
                      <p className="text-xs text-[#697586]">{e.company_name || '—'}</p>
                    </td>
                    <td className="py-3 px-4 text-[#1C2635]">{e.product_name || 'General'}</td>
                    <td className="py-3 px-4 text-xs uppercase text-[#697586]">
                      {e.enquiry_type?.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 text-[#101D35] uppercase">
                        {e.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-xs text-[#697586]">
                      {e.created_at ? toDate(e.created_at).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
