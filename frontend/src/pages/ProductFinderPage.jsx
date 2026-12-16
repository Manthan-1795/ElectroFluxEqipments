import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, CheckCircle2, ArrowRight, RotateCcw, Loader2, ShieldAlert } from 'lucide-react';
import { fetchIndustries, runProductFinder } from '../api/publicApi';
import { useModal } from '../context/ModalContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';

const MATERIAL_OPTIONS = [
  { value: 'ferrous_scrap', label: 'Ferrous Scrap / Turnings / Shredded Steel' },
  { value: 'steel_plates_billets', label: 'Steel Plates, Billets, Slabs or Coils' },
  { value: 'coal_ash', label: 'Coal, Lignite or Boiler Ash' },
  { value: 'bulk_minerals', label: 'Bulk Minerals, Ores, Cement or Aggregates' },
  { value: 'foundry_sand', label: 'Foundry Sand & Castings' },
  { value: 'plastic_food_grains', label: 'Plastics, Sugar, Grains or Fine Powders' },
  { value: 'other', label: 'Other Industrial Bulk Material' },
];

const FUNCTION_OPTIONS = [
  { value: 'lifting', label: 'Lifting & Material Handling (Cranes / Excavators)' },
  { value: 'separation', label: 'Tramp Iron & Ferrous Magnetic Separation' },
  { value: 'feeding', label: 'Controlled Bulk Feeding, Screening or Conveying' },
];

const OPERATING_OPTIONS = [
  { value: 'heavy_duty_continuous', label: 'Heavy-Duty Continuous Plant Operation' },
  { value: 'excavator_mounted', label: 'Mobile Excavator / Crane Mounted Operation' },
  { value: 'conveyor_line', label: 'Over / Under Conveyor Belt Line' },
  { value: 'hopper_chute_pipeline', label: 'Hopper, Chute, Duct or Pipeline Installation' },
  { value: 'high_temperature', label: 'High-Temperature Foundry / Slag Environment' },
  { value: 'standard', label: 'Standard Indoor / Process Line' },
];

export default function ProductFinderPage() {
  const { openEnquiryModal } = useModal();
  const [industries, setIndustries] = useState([]);
  const [form, setForm] = useState({
    industry: '',
    material: '',
    functionType: '',
    application: '',
    operatingRequirement: '',
  });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Smart Product Finder | Electro Flux Equipments Pvt. Ltd.';
    (async () => {
      try {
        const res = await fetchIndustries();
        setIndustries(res?.data || []);
      } catch {
        // fallback handled by empty list
      }
    })();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await runProductFinder(form);
      setResult(res?.data || null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Unable to generate recommendations.');
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setForm({
      industry: '',
      material: '',
      functionType: '',
      application: '',
      operatingRequirement: '',
    });
    setResult(null);
    setError('');
  };

  const buildRequirementSummary = () =>
    [
      form.industry && `Industry: ${form.industry}`,
      form.material && `Material: ${MATERIAL_OPTIONS.find((m) => m.value === form.material)?.label || form.material}`,
      form.functionType && `Function: ${form.functionType}`,
      form.application && `Application: ${form.application}`,
      form.operatingRequirement &&
        `Operating Requirement: ${
          OPERATING_OPTIONS.find((o) => o.value === form.operatingRequirement)?.label || form.operatingRequirement
        }`,
    ]
      .filter(Boolean)
      .join('\n');

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs
            items={[{ label: 'Products', to: '/products' }, { label: 'Smart Product Finder' }]}
            light
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
              <Compass className="w-4 h-4" /> Rule-Based Recommendation Assistant
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">Smart Product Finder</h1>
            <p className="text-slate-300 mt-2 text-sm md:text-base">
              Answer five operational questions to shortlist suitable Electro Flux magnetic or vibratory equipments using transparent matching rules.
            </p>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 grid gap-8 lg:grid-cols-12">
        {/* 5-Question Form */}
        <form
          onSubmit={handleSubmit}
          className="lg:col-span-5 bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-5 h-fit"
        >
          <div>
            <label className="block text-sm font-semibold text-[#101D35] mb-1.5">
              1. Which industry do you work in?
            </label>
            <select
              value={form.industry}
              onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
            >
              <option value="">Select Industry</option>
              {industries.map((ind) => (
                <option key={ind.id} value={ind.slug}>
                  {ind.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#101D35] mb-1.5">
              2. What material are you handling?
            </label>
            <select
              value={form.material}
              onChange={(e) => setForm((p) => ({ ...p, material: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
            >
              <option value="">Select Material</option>
              {MATERIAL_OPTIONS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#101D35] mb-1.5">
              3. Do you need lifting, separation or feeding?
            </label>
            <div className="space-y-2">
              {FUNCTION_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`flex items-center gap-2.5 rounded-lg border p-3 cursor-pointer text-sm transition ${
                    form.functionType === opt.value
                      ? 'border-[#174A78] bg-blue-50/50 text-[#101D35] font-medium'
                      : 'border-slate-200 text-[#1C2635] hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="radio"
                    name="functionType"
                    value={opt.value}
                    checked={form.functionType === opt.value}
                    onChange={(e) => setForm((p) => ({ ...p, functionType: e.target.value }))}
                    className="text-[#174A78]"
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#101D35] mb-1.5">
              4. What is your industrial application?
            </label>
            <input
              type="text"
              value={form.application}
              onChange={(e) => setForm((p) => ({ ...p, application: e.target.value }))}
              placeholder="e.g., Scrap yard loading, tramp iron removal on conveyor..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-[#101D35] mb-1.5">
              5. What are your operating requirements?
            </label>
            <select
              value={form.operatingRequirement}
              onChange={(e) => setForm((p) => ({ ...p, operatingRequirement: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 px-3 py-2.5 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
            >
              <option value="">Select Operating Requirement</option>
              {OPERATING_OPTIONS.map((op) => (
                <option key={op.value} value={op.value}>
                  {op.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" disabled={loading} className="flex-1 justify-center">
              {loading ? 'Analyzing...' : 'Find Matching Equipments'}
            </Button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-[#697586] hover:bg-slate-50"
            >
              <RotateCcw className="w-4 h-4" /> Reset
            </button>
          </div>
        </form>

        {/* Results Panel */}
        <div className="lg:col-span-7 space-y-5">
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">{error}</div>
          )}

          {!result && !loading && (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center">
              <Compass className="w-10 h-10 text-[#174A78] mx-auto mb-3 opacity-80" />
              <h2 className="text-lg font-bold text-[#101D35]">Ready to Match Your Application</h2>
              <p className="text-sm text-[#697586] mt-1 max-w-md mx-auto">
                Select your industry, material, and operational needs on the left to see recommended Electro Flux equipment and the exact matching rules applied.
              </p>
            </div>
          )}

          {loading && (
            <div className="bg-white rounded-xl border border-slate-200 p-12 flex items-center justify-center">
              <Loader2 className="w-6 h-6 animate-spin text-[#174A78] mr-2" />
              <span className="text-sm text-[#697586]">Evaluating product catalogue rules...</span>
            </div>
          )}

          {result && !loading && (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
                <div>
                  <h2 className="text-lg font-bold text-[#101D35]">
                    {result.recommendations?.length || 0} Recommended Equipment(s)
                  </h2>
                  <p className="text-xs text-[#697586] mt-0.5">
                    Ranked transparently by category, industry, material, and operating rules.
                  </p>
                </div>
                <Button
                  onClick={() =>
                    openEnquiryModal({
                      message: `Product Finder Requirements:\n${buildRequirementSummary()}`,
                      industry: form.industry,
                    })
                  }
                >
                  Submit Enquiry with Requirements
                </Button>
              </div>

              {result.recommendations?.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
                  <p className="text-sm text-[#1C2635]">
                    No direct rule match found for this combination. Our engineering team can recommend a custom configuration.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {result.recommendations.map(({ product, score, matchReasons }) => (
                    <div
                      key={product.id}
                      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row gap-5"
                    >
                      <img
                        src={
                          product.primary_image_url ||
                          product.images?.[0]?.image_url ||
                          '/placeholder-equipment.jpg'
                        }
                        alt={product.name}
                        className="w-full sm:w-44 h-36 object-contain bg-white p-2 rounded-lg border border-slate-200 shrink-0"
                      />
                      <div className="flex-1 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
                            {product.category?.name}
                          </span>
                          <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                            Rule Score: {score}
                          </span>
                        </div>
                        <h3 className="text-lg font-bold text-[#101D35]">{product.name}</h3>
                        <p className="text-xs text-[#697586] line-clamp-2">{product.short_description}</p>

                        <div className="pt-1 space-y-1">
                          {matchReasons.map((reason, idx) => (
                            <div key={idx} className="flex items-start gap-1.5 text-xs text-[#1C2635]">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#174A78] shrink-0 mt-0.5" />
                              <span>{reason}</span>
                            </div>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-3 pt-2">
                          <Link
                            to={`/products/${product.category?.slug || 'all'}/${product.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A78] hover:underline"
                          >
                            View Product Details <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                          <button
                            type="button"
                            onClick={() =>
                              openEnquiryModal({
                                product,
                                industry: form.industry,
                                message: `Product Finder Requirements:\n${buildRequirementSummary()}`,
                              })
                            }
                            className="text-xs font-semibold text-[#F28C28] hover:underline"
                          >
                            Request Quote for This Model
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-4 text-xs text-amber-900">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                <span>{result.disclaimer}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
