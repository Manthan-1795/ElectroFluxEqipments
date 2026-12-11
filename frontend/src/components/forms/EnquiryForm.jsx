import { useState, useEffect } from 'react';
import { CheckCircle2, FileDown, Paperclip, Send } from 'lucide-react';
import Button from '../common/Button';
import { useToast } from '../../context/ToastContext';
import {
  fetchCategories,
  fetchIndustries,
  fetchProducts,
  submitEnquiry,
  submitBrochureLead,
} from '../../api/publicApi';

export default function EnquiryForm({
  mode = 'quote',
  defaultProductName = '',
  defaultCategoryName = '',
  defaultIndustryName = '',
  onSuccess,
}) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    companyName: '',
    designation: '',
    productCategory: defaultCategoryName,
    productName: defaultProductName,
    industry: defaultIndustryName,
    quantityRequired: '',
    applicationDetails: '',
    message: '',
  });
  const [attachment, setAttachment] = useState(null);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [industries, setIndustries] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [confirmation, setConfirmation] = useState(null);
  const { showToast } = useToast();

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      productName: defaultProductName || prev.productName,
      productCategory: defaultCategoryName || prev.productCategory,
      industry: defaultIndustryName || prev.industry,
    }));
  }, [defaultProductName, defaultCategoryName, defaultIndustryName]);

  useEffect(() => {
    if (mode === 'brochure') return;
    Promise.all([
      fetchCategories().catch(() => ({ data: [] })),
      fetchProducts({ limit: 50 }).catch(() => ({ data: [] })),
      fetchIndustries().catch(() => ({ data: [] })),
    ]).then(([cRes, pRes, iRes]) => {
      setCategories(cRes.data || []);
      setProducts(pRes.data || []);
      setIndustries(iRes.data || []);
    });
  }, [mode]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setConfirmation(null);

    try {
      if (mode === 'brochure') {
        const res = await submitBrochureLead(form);
        setConfirmation({
          referenceCode: res.data?.referenceCode,
          brochureUrl: res.data?.brochureUrl,
          message: res.message,
        });
        showToast({
          type: 'success',
          title: 'Brochure Ready',
          message: `Reference ${res.data?.referenceCode || ''} generated.`,
        });
        if (res.data?.brochureUrl) {
          window.open(res.data.brochureUrl, '_blank', 'noopener,noreferrer');
        }
      } else {
        const payload = new FormData();
        payload.append('enquiryType', form.productName ? 'product_quote' : 'general');
        Object.entries(form).forEach(([k, v]) => {
          if (v) payload.append(k, v);
        });
        if (attachment) {
          payload.append('attachment', attachment);
        }

        const res = await submitEnquiry(payload);
        setConfirmation({
          referenceCode: res.data?.referenceCode,
          message: res.message,
        });
        showToast({
          type: 'success',
          title: `Enquiry Submitted (${res.data?.referenceCode || ''})`,
          message: 'Confirmation email sent. Our engineering team will contact you shortly.',
        });
        setAttachment(null);
      }
      onSuccess?.(form);
    } catch (err) {
      const detailMsg = err.errors?.[0]?.message || err.message || 'Submission failed. Please try again.';
      showToast({
        type: 'error',
        title: 'Submission Failed',
        message: detailMsg,
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmation) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-6 text-center space-y-3">
        <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
        <h3 className="text-lg font-bold text-[#101D35]">
          {mode === 'brochure' ? 'Brochure Download Ready' : 'Enquiry Submitted Successfully'}
        </h3>
        {confirmation.referenceCode && (
          <p className="text-sm text-[#1C2635]">
            Reference Number:{' '}
            <span className="font-mono font-bold text-[#174A78]">{confirmation.referenceCode}</span>
          </p>
        )}
        <p className="text-sm text-[#697586]">{confirmation.message}</p>
        {confirmation.brochureUrl && (
          <div className="pt-2">
            <a href={confirmation.brochureUrl} target="_blank" rel="noreferrer">
              <Button variant="accent" size="sm" leftIcon={FileDown}>
                Open Brochure PDF
              </Button>
            </a>
          </div>
        )}
        <div className="pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmation(null)}
          >
            Submit Another Request
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-name" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Full Name *
          </label>
          <input
            id="enq-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleChange}
            placeholder="Your full name"
            className="input-industrial"
          />
        </div>
        <div>
          <label htmlFor="enq-email" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Work Email *
          </label>
          <input
            id="enq-email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={handleChange}
            placeholder="name@company.com"
            className="input-industrial"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-phone" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Phone Number *
          </label>
          <input
            id="enq-phone"
            name="phone"
            type="tel"
            required
            value={form.phone}
            onChange={handleChange}
            placeholder="+91 98XXX XXXXX"
            className="input-industrial"
          />
        </div>
        <div>
          <label htmlFor="enq-company" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Company Name
          </label>
          <input
            id="enq-company"
            name="companyName"
            type="text"
            value={form.companyName}
            onChange={handleChange}
            placeholder="Organization / Plant name"
            className="input-industrial"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="enq-designation" className="block text-xs font-semibold text-[#101D35] mb-1.5">
            Designation
          </label>
          <input
            id="enq-designation"
            name="designation"
            type="text"
            value={form.designation}
            onChange={handleChange}
            placeholder="e.g. Plant Manager"
            className="input-industrial"
          />
        </div>

        {mode !== 'brochure' && (
          <div>
            <label htmlFor="enq-qty" className="block text-xs font-semibold text-[#101D35] mb-1.5">
              Quantity Required
            </label>
            <input
              id="enq-qty"
              name="quantityRequired"
              type="text"
              value={form.quantityRequired}
              onChange={handleChange}
              placeholder="e.g. 2 Units"
              className="input-industrial"
            />
          </div>
        )}
      </div>

      {mode !== 'brochure' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="enq-cat" className="block text-xs font-semibold text-[#101D35] mb-1.5">
                Product Category
              </label>
              <select
                id="enq-cat"
                name="productCategory"
                value={form.productCategory}
                onChange={handleChange}
                className="input-industrial"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="enq-product" className="block text-xs font-semibold text-[#101D35] mb-1.5">
                Product
              </label>
              <select
                id="enq-product"
                name="productName"
                value={form.productName}
                onChange={handleChange}
                className="input-industrial"
              >
                <option value="">Select product</option>
                {defaultProductName && !products.some((p) => p.name === defaultProductName) && (
                  <option value={defaultProductName}>{defaultProductName}</option>
                )}
                {products.map((p) => (
                  <option key={p.slug} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="enq-ind" className="block text-xs font-semibold text-[#101D35] mb-1.5">
                Industry
              </label>
              <select
                id="enq-ind"
                name="industry"
                value={form.industry}
                onChange={handleChange}
                className="input-industrial"
              >
                <option value="">Select industry</option>
                {industries.map((i) => (
                  <option key={i.slug} value={i.name}>
                    {i.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="enq-app" className="block text-xs font-semibold text-[#101D35] mb-1.5">
              Application Details
            </label>
            <input
              id="enq-app"
              name="applicationDetails"
              type="text"
              value={form.applicationDetails}
              onChange={handleChange}
              placeholder="Material type, belt width, crane capacity, duty cycle, or operating temp..."
              className="input-industrial"
            />
          </div>

          <div>
            <label htmlFor="enq-msg" className="block text-xs font-semibold text-[#101D35] mb-1.5">
              Message
            </label>
            <textarea
              id="enq-msg"
              name="message"
              rows={3}
              value={form.message}
              onChange={handleChange}
              placeholder="Additional project details or delivery timeline..."
              className="input-industrial resize-none"
            />
          </div>

          <div>
            <label htmlFor="enq-file" className="block text-xs font-semibold text-[#101D35] mb-1.5">
              Optional Technical Document Attachment (PDF, DOC, DOCX, JPG, PNG — Max 10 MB)
            </label>
            <label className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg border border-dashed border-slate-300 bg-[#F4F6F9] text-sm text-[#697586] cursor-pointer hover:border-[#174A78]">
              <Paperclip className="w-4 h-4 text-[#174A78]" />
              <span className="truncate">
                {attachment ? attachment.name : 'Choose technical drawing or specification sheet...'}
              </span>
              <input
                id="enq-file"
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.webp"
                onChange={(e) => setAttachment(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>
        </>
      )}

      <Button
        type="submit"
        variant="accent"
        loading={submitting}
        rightIcon={mode === 'brochure' ? FileDown : Send}
        className="w-full"
      >
        {mode === 'brochure' ? 'Download Brochure PDF' : 'Submit Quote Request'}
      </Button>
    </form>
  );
}
