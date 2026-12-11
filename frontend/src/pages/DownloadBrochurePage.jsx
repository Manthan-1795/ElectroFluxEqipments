import { useEffect, useState } from 'react';
import { FileDown } from 'lucide-react';
import { fetchProductBrochures, submitBrochureLead } from '../api/publicApi';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SectionHeading from '../components/common/SectionHeading';
import Button from '../components/common/Button';
import { useToast } from '../context/ToastContext';

export default function DownloadBrochurePage() {
  const [brochures, setBrochures] = useState([]);
  const [selectedBrochureId, setSelectedBrochureId] = useState('');
  const [form, setForm] = useState({
    name: '',
    companyName: '',
    designation: '',
    email: '',
    phone: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [downloadResult, setDownloadResult] = useState(null);
  const { showToast } = useToast();

  useDocumentTitle('Download Brochure', 'Download technical PDF brochures for Electro Flux magnetic and vibratory equipment.');

  useEffect(() => {
    fetchProductBrochures()
      .then((res) => setBrochures(res.data || []))
      .catch(() => setBrochures([]));
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const selected = brochures.find((b) => String(b.id) === String(selectedBrochureId));
      const res = await submitBrochureLead({
        ...form,
        brochureId: selectedBrochureId || undefined,
        productName: selected?.title || 'Full Product Catalogue',
      });
      setDownloadResult(res.data);
      showToast({
        type: 'success',
        title: 'Brochure Ready',
        message: `Reference ${res.data?.referenceCode || ''} generated.`,
      });
    } catch (err) {
      showToast({
        type: 'error',
        title: 'Download Failed',
        message: err.message || 'Please check your contact information.',
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#F4F6F9] pb-20">
      <div className="bg-[#101D35] text-white py-12 border-b border-slate-800">
        <div className="container-industrial">
          <Breadcrumbs
            className="!text-slate-300 mb-4 [&_span]:text-white [&_a:hover]:text-[#F28C28]"
            items={[{ label: 'Resources' }, { label: 'Download Brochure' }]}
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Download Technical Brochures</h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Select a product brochure or the complete Electro Flux catalogue and enter your contact
            details to access the PDF immediately.
          </p>
        </div>
      </div>

      <div className="container-industrial pt-12 max-w-2xl">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
          <SectionHeading
            eyebrow="PDF Catalogue"
            title="Select Brochure &amp; Request Access"
          />

          {downloadResult ? (
            <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-3">
              <p className="text-base font-bold text-[#101D35]">Your Brochure is Ready</p>
              <p className="text-xs font-mono text-[#174A78]">Ref: {downloadResult.referenceCode}</p>
              <div>
                <a href={downloadResult.brochureUrl} target="_blank" rel="noreferrer">
                  <Button variant="accent" leftIcon={FileDown}>
                    Download PDF Now
                  </Button>
                </a>
              </div>
              <div>
                <Button variant="outline" size="sm" onClick={() => setDownloadResult(null)}>
                  Download Another Brochure
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="brc-select" className="block text-xs font-semibold text-[#101D35] mb-1.5">
                  Select Product Brochure
                </label>
                <select
                  id="brc-select"
                  value={selectedBrochureId}
                  onChange={(e) => setSelectedBrochureId(e.target.value)}
                  className="input-industrial"
                >
                  <option value="">Electro Flux Full Product Catalogue (PDF)</option>
                  {brochures.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#101D35] mb-1.5">Name *</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="Full Name"
                    className="input-industrial"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101D35] mb-1.5">Company Name</label>
                  <input
                    type="text"
                    value={form.companyName}
                    onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                    placeholder="Company Name"
                    className="input-industrial"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#101D35] mb-1.5">Designation</label>
                  <input
                    type="text"
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    placeholder="Designation"
                    className="input-industrial"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#101D35] mb-1.5">Phone Number *</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="Phone Number"
                    className="input-industrial"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#101D35] mb-1.5">Email *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="Email Address"
                  className="input-industrial"
                />
              </div>

              <Button type="submit" variant="accent" loading={submitting} rightIcon={FileDown} className="w-full">
                Get Brochure PDF
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
