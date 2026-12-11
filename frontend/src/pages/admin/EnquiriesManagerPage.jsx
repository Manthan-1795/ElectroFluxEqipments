import { useEffect, useState } from 'react';
import { Download, Eye, Search } from 'lucide-react';
import axiosClient from '../../api/axiosClient';
import {
  fetchAdminEnquiries,
  fetchAdminEnquiryById,
  fetchAdminUsers,
  updateAdminEnquiry,
} from '../../api/adminApi';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import LoadingState from '../../components/common/LoadingState';
import { useToast } from '../../context/ToastContext';

const STATUSES = ['new', 'contacted', 'in_progress', 'quoted', 'closed'];

export default function EnquiriesManagerPage() {
  const [enquiries, setEnquiries] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [meta, setMeta] = useState({ page: 1, totalPages: 1, total: 0 });
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [sort, setSort] = useState('desc');
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [noteInput, setNoteInput] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [assigneeId, setAssigneeId] = useState('');
  const { showToast } = useToast();

  const load = async () => {
    setLoading(true);
    try {
      const res = await fetchAdminEnquiries({ search, status: statusFilter, sort, page, limit: 15 });
      setEnquiries(res.data || []);
      setMeta(res.meta || { page: 1, totalPages: 1, total: 0 });
    } catch (err) {
      showToast({ type: 'error', title: 'Load Failed', message: err.message });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [statusFilter, sort, page]);

  useEffect(() => {
    fetchAdminUsers()
      .then((res) => setAdmins(res.data || []))
      .catch(() => setAdmins([]));
  }, []);

  const openDetail = async (id) => {
    try {
      const res = await fetchAdminEnquiryById(id);
      setSelected(res.data);
      setNewStatus(res.data.status);
      setAssigneeId(res.data.assigned_admin_id || '');
      setNoteInput('');
    } catch (err) {
      showToast({ type: 'error', title: 'Error', message: err.message });
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    try {
      const res = await updateAdminEnquiry(selected.id, {
        status: newStatus,
        assigned_admin_id: assigneeId || null,
        note: noteInput,
      });
      setSelected(res.data);
      setNoteInput('');
      showToast({ type: 'success', title: 'Enquiry Updated', message: selected.reference_code });
      load();
    } catch (err) {
      showToast({ type: 'error', title: 'Update Failed', message: err.message });
    }
  };

  const handleExportCsv = async () => {
    try {
      const token = localStorage.getItem('ef_admin_token');
      const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
      const qs = new URLSearchParams({ search, status: statusFilter }).toString();
      const response = await fetch(`${base}/enquiries/export/csv?${qs}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!response.ok) throw new Error('CSV export failed');
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'electroflux-enquiries.csv';
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      showToast({ type: 'error', title: 'Export Failed', message: err.message });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#101D35]">Enquiry &amp; Quotation Management</h1>
          <p className="text-sm text-[#697586]">Total: {meta.total} enquiries</p>
        </div>
        <Button variant="outline" leftIcon={Download} onClick={handleExportCsv}>
          Export CSV
        </Button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-card flex flex-wrap gap-3 items-center">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setPage(1);
            load();
          }}
          className="flex gap-2 flex-1 min-w-[240px]"
        >
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#697586] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search reference, name, email, company, product..."
              className="input-industrial pl-9"
            />
          </div>
          <Button type="submit" size="md">Search</Button>
        </form>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="input-industrial w-auto"
        >
          <option value="">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {s.replace('_', ' ').toUpperCase()}
            </option>
          ))}
        </select>

        <select
          value={sort}
          onChange={(e) => setSort(e.target.value)}
          className="input-industrial w-auto"
        >
          <option value="desc">Newest First</option>
          <option value="asc">Oldest First</option>
        </select>
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="bg-white rounded-xl border border-slate-200 shadow-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F4F6F9] text-xs uppercase tracking-wider text-[#697586]">
              <tr>
                <th className="py-3 px-4">Reference</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Product / Industry</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Assigned</th>
                <th className="py-3 px-4 text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {enquiries.map((enq) => (
                <tr key={enq.id} className="hover:bg-[#F4F6F9]/50">
                  <td className="py-3 px-4 font-mono text-xs font-semibold text-[#174A78]">
                    {enq.reference_code}
                  </td>
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#101D35]">{enq.name}</p>
                    <p className="text-xs text-[#697586]">{enq.email} • {enq.phone}</p>
                  </td>
                  <td className="py-3 px-4 text-xs">
                    <p className="font-medium text-[#1C2635]">{enq.product_name || 'General'}</p>
                    <p className="text-[#697586]">{enq.industry_name || '—'}</p>
                  </td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-slate-100 uppercase">
                      {enq.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#697586]">{enq.assignee?.name || 'Unassigned'}</td>
                  <td className="py-3 px-4 text-right">
                    <Button size="sm" variant="outline" leftIcon={Eye} onClick={() => openDetail(enq.id)}>
                      Manage
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Enquiry ${selected?.reference_code || ''}`}
        size="lg"
      >
        {selected && (
          <div className="space-y-6 text-sm">
            <div className="grid grid-cols-2 gap-3 bg-[#F4F6F9] p-4 rounded-xl border border-slate-200">
              <div><strong className="block text-xs text-[#697586]">Name</strong>{selected.name}</div>
              <div><strong className="block text-xs text-[#697586]">Company</strong>{selected.company_name || '—'}</div>
              <div><strong className="block text-xs text-[#697586]">Email</strong>{selected.email}</div>
              <div><strong className="block text-xs text-[#697586]">Phone</strong>{selected.phone}</div>
              <div><strong className="block text-xs text-[#697586]">Product</strong>{selected.product_name || '—'}</div>
              <div><strong className="block text-xs text-[#697586]">Quantity</strong>{selected.quantity_required || '—'}</div>
              <div className="col-span-2"><strong className="block text-xs text-[#697586]">Message / Application</strong>{selected.application_details || selected.message || '—'}</div>
            </div>

            <form onSubmit={handleUpdate} className="space-y-3 border-t border-slate-200 pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#101D35] mb-1">Status</label>
                  <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="input-industrial">
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s.replace('_', ' ').toUpperCase()}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101D35] mb-1">Assign To</label>
                  <select value={assigneeId} onChange={(e) => setAssigneeId(e.target.value)} className="input-industrial">
                    <option value="">Unassigned</option>
                    {admins.map((a) => (
                      <option key={a.id} value={a.id}>{a.name} ({a.role})</option>
                    ))}
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#101D35] mb-1">Add Internal Note</label>
                <textarea
                  rows={2}
                  value={noteInput}
                  onChange={(e) => setNoteInput(e.target.value)}
                  placeholder="Log call summary, quote sent, or follow-up action..."
                  className="input-industrial"
                />
              </div>
              <Button type="submit" variant="accent" size="sm">Save Update &amp; Note</Button>
            </form>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#697586] mb-2">
                Internal History ({selected.notes?.length || 0})
              </h3>
              <div className="space-y-2 max-h-44 overflow-y-auto">
                {(selected.notes || []).map((n) => (
                  <div key={n.id} className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-xs">
                    <p className="text-[#1C2635]">{n.note}</p>
                    <p className="mt-1 text-[#697586]">
                      {n.author?.name || 'Admin'} • {new Date(n.created_at).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
