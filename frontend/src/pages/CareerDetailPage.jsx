import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MapPin, Clock, ArrowLeft, Upload, CheckCircle2, Loader2 } from 'lucide-react';
import { fetchPublicCareerById, submitJobApplication } from '../api/publicApi';
import { useToast } from '../context/ToastContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';

export default function CareerDetailPage() {
  const { id } = useParams();
  const { showToast } = useToast();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [form, setForm] = useState({ name: '', email: '', phone: '', coverLetter: '' });
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetchPublicCareerById(id);
        setJob(res?.data || null);
        if (res?.data?.title) {
          document.title = `${res.data.title} | Careers | Electro Flux Equipments`;
        }
      } catch {
        setError('This job opening could not be found or is no longer active.');
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('careerId', id);
      fd.append('name', form.name);
      fd.append('email', form.email);
      fd.append('phone', form.phone);
      if (form.coverLetter) fd.append('coverLetter', form.coverLetter);
      if (resumeFile) fd.append('resume', resumeFile);

      await submitJobApplication(fd);
      setSubmitted(true);
      showToast('Application submitted successfully', 'success');
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to submit application', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center bg-[#F4F6F9]">
        <Loader2 className="w-6 h-6 animate-spin text-[#174A78] mr-2" />
        <span className="text-sm text-[#697586]">Loading job details...</span>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center bg-[#F4F6F9] p-6 text-center">
        <h1 className="text-xl font-bold text-[#101D35]">{error || 'Job Opening Not Found'}</h1>
        <Link to="/careers" className="mt-4 text-sm font-semibold text-[#174A78] hover:underline">
          Back to Careers
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs
            items={[{ label: 'Careers', to: '/careers' }, { label: job.title }]}
            light
          />
          <div className="mt-4">
            {job.department && (
              <span className="text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
                {job.department}
              </span>
            )}
            <h1 className="text-3xl font-bold mt-1">{job.title}</h1>
            <div className="flex flex-wrap items-center gap-5 text-sm text-slate-300 mt-3">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-[#F28C28]" /> {job.location}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-[#F28C28]" /> {job.employment_type}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
          <Link
            to="/careers"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#174A78] hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to all openings
          </Link>
          <h2 className="text-xl font-bold text-[#101D35]">Role Overview</h2>
          <div className="text-sm text-[#1C2635] whitespace-pre-line leading-relaxed">
            {job.description || 'Contact HR for full role responsibilities.'}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-sm h-fit">
          <h2 className="text-xl font-bold text-[#101D35]">Apply for {job.title}</h2>
          {submitted ? (
            <div className="mt-5 rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
              <h3 className="font-bold text-emerald-900">Application Submitted</h3>
              <p className="text-xs text-emerald-800">
                Thank you for applying. We have received your CV and contact details.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#1C2635] mb-1">Full Name *</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#174A78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C2635] mb-1">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#174A78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C2635] mb-1">Phone *</label>
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#174A78] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C2635] mb-1">
                  CV / Resume (PDF, DOC, DOCX)
                </label>
                <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-[#1C2635] cursor-pointer hover:bg-slate-100">
                  <Upload className="w-4 h-4 text-[#174A78]" />
                  <span>{resumeFile ? resumeFile.name : 'Upload CV'}</span>
                  <input
                    type="file"
                    accept=".pdf,.doc,.docx"
                    className="hidden"
                    onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                  />
                </label>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#1C2635] mb-1">Cover Letter</label>
                <textarea
                  rows={3}
                  value={form.coverLetter}
                  onChange={(e) => setForm((p) => ({ ...p, coverLetter: e.target.value }))}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#174A78] focus:outline-none"
                />
              </div>
              <Button type="submit" disabled={submitting} className="w-full justify-center">
                {submitting ? 'Submitting...' : 'Submit Application'}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
