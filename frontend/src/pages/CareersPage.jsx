import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, MapPin, Clock, ArrowRight, Loader2, Upload, CheckCircle2 } from 'lucide-react';
import { fetchPublicCareers, submitJobApplication } from '../api/publicApi';
import { useToast } from '../context/ToastContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';

export default function CareersPage() {
  const { showToast } = useToast();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDept, setSelectedDept] = useState('all');

  // General / Quick Application State
  const [form, setForm] = useState({ careerId: '', name: '', email: '', phone: '', coverLetter: '' });
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    document.title = 'Careers | Electro Flux Equipments Pvt. Ltd.';
    (async () => {
      try {
        const res = await fetchPublicCareers();
        setJobs(res?.data || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const departments = ['all', ...new Set(jobs.map((j) => j.department).filter(Boolean))];
  const filteredJobs =
    selectedDept === 'all' ? jobs : jobs.filter((j) => j.department === selectedDept);

  const handleApplySubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const fd = new FormData();
      if (form.careerId) fd.append('careerId', form.careerId);
      fd.append('name', form.name);
      fd.append('email', form.email);
      fd.append('phone', form.phone);
      if (form.coverLetter) fd.append('coverLetter', form.coverLetter);
      if (resumeFile) fd.append('resume', resumeFile);

      await submitJobApplication(fd);
      setSubmitted(true);
      showToast('Your job application has been submitted successfully.', 'success');
      setForm({ careerId: '', name: '', email: '', phone: '', coverLetter: '' });
      setResumeFile(null);
    } catch (err) {
      showToast(err?.response?.data?.message || 'Failed to submit application.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs items={[{ label: 'Careers' }]} light />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
              <Briefcase className="w-4 h-4" /> Join Our Engineering Team
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">Careers at Electro Flux</h1>
            <p className="text-slate-300 mt-2 text-sm md:text-base">
              Build industrial electromagnetic, magnetic separation, and vibratory material handling solutions with us.
            </p>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 grid gap-8 lg:grid-cols-12">
        {/* Open Positions */}
        <div className="lg:col-span-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-2xl font-bold text-[#101D35]">Open Positions</h2>
            <div className="flex flex-wrap gap-2">
              {departments.map((dept) => (
                <button
                  key={dept}
                  type="button"
                  onClick={() => setSelectedDept(dept)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize transition ${
                    selectedDept === dept
                      ? 'bg-[#101D35] text-white'
                      : 'bg-white border border-slate-200 text-[#1C2635] hover:bg-slate-50'
                  }`}
                >
                  {dept}
                </button>
              ))}
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-xl border border-slate-200 p-12 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#174A78] mr-2" />
              <span className="text-sm text-[#697586]">Loading openings...</span>
            </div>
          ) : filteredJobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-[#697586]">
              No active openings listed right now. You can still submit your CV using the application form.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:border-[#174A78] transition"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                    <div>
                      {job.department && (
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
                          {job.department}
                        </span>
                      )}
                      <h3 className="text-lg font-bold text-[#101D35] mt-0.5">{job.title}</h3>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-[#697586] mt-2">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5" /> {job.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5" /> {job.employment_type}
                        </span>
                      </div>
                    </div>
                    <Link
                      to={`/careers/${job.id}`}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-[#101D35] px-4 py-2 text-xs font-semibold text-white hover:bg-[#174A78] shrink-0"
                    >
                      View &amp; Apply <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                  {job.description && (
                    <p className="text-sm text-[#697586] mt-3 line-clamp-2">{job.description}</p>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Application Form */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <h2 className="text-xl font-bold text-[#101D35]">Submit Your Application</h2>
            <p className="text-xs text-[#697586] mt-1">
              Apply for an open role or submit a general application with your CV.
            </p>

            {submitted ? (
              <div className="mt-6 rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center space-y-2">
                <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto" />
                <h3 className="font-bold text-emerald-900">Application Received</h3>
                <p className="text-xs text-emerald-800">
                  Thank you for applying to Electro Flux Equipments Pvt. Ltd. Our HR team will review your CV.
                </p>
                <button
                  type="button"
                  onClick={() => setSubmitted(false)}
                  className="text-xs font-semibold text-[#174A78] underline pt-1"
                >
                  Submit another application
                </button>
              </div>
            ) : (
              <form onSubmit={handleApplySubmit} className="mt-5 space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#1C2635] mb-1">Position</label>
                  <select
                    value={form.careerId}
                    onChange={(e) => setForm((p) => ({ ...p, careerId: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
                  >
                    <option value="">General Application</option>
                    {jobs.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.title} ({j.location})
                      </option>
                    ))}
                  </select>
                </div>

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

                <div className="grid gap-3 sm:grid-cols-2">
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
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C2635] mb-1">
                    Upload CV / Resume (PDF, DOC, DOCX)
                  </label>
                  <label className="flex items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-[#1C2635] cursor-pointer hover:bg-slate-100">
                    <Upload className="w-4 h-4 text-[#174A78]" />
                    <span>{resumeFile ? resumeFile.name : 'Choose CV file'}</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx"
                      className="hidden"
                      onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                    />
                  </label>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#1C2635] mb-1">
                    Cover Letter / Notes
                  </label>
                  <textarea
                    rows={3}
                    value={form.coverLetter}
                    onChange={(e) => setForm((p) => ({ ...p, coverLetter: e.target.value }))}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-[#174A78] focus:outline-none"
                  />
                </div>

                <Button type="submit" disabled={submitting} className="w-full justify-center">
                  {submitting ? 'Submitting Application...' : 'Submit Application'}
                </Button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
