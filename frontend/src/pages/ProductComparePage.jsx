import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Scale, Plus, X, CheckCircle2, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { fetchProducts, fetchProductsCompare } from '../api/publicApi';
import { useModal } from '../context/ModalContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';

export default function ProductComparePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { openEnquiryModal } = useModal();

  const [allProducts, setAllProducts] = useState([]);
  const [selectedSlugs, setSelectedSlugs] = useState(() => {
    const param = searchParams.get('products') || '';
    const initial = param.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 3);
    return initial.length >= 2 ? initial : ['', ''];
  });

  const [compareData, setCompareData] = useState({ products: [], compatibleSpecKeys: [] });
  const [loadingList, setLoadingList] = useState(true);
  const [loadingCompare, setLoadingCompare] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    document.title = 'Compare Products | Electro Flux Equipments Pvt. Ltd.';
    (async () => {
      try {
        const res = await fetchProducts({ limit: 50 });
        setAllProducts(res?.data || []);
      } catch {
        setError('Unable to load product list.');
      } finally {
        setLoadingList(false);
      }
    })();
  }, []);

  const validSlugs = [...new Set(selectedSlugs.filter(Boolean))].slice(0, 3);

  useEffect(() => {
    if (validSlugs.length < 2) {
      setCompareData({ products: [], compatibleSpecKeys: [] });
      return;
    }

    setSearchParams({ products: validSlugs.join(',') }, { replace: true });
    (async () => {
      setLoadingCompare(true);
      setError('');
      try {
        const res = await fetchProductsCompare(validSlugs);
        setCompareData(res?.data || { products: [], compatibleSpecKeys: [] });
      } catch (err) {
        setError(err?.response?.data?.message || 'Unable to compare selected products.');
      } finally {
        setLoadingCompare(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [validSlugs.join(',')]);

  const handleSlotChange = (index, slug) => {
    setSelectedSlugs((prev) => {
      const next = [...prev];
      next[index] = slug;
      return next;
    });
  };

  const addThirdSlot = () => {
    if (selectedSlugs.length < 3) {
      setSelectedSlugs((prev) => [...prev, '']);
    }
  };

  const removeSlot = (index) => {
    if (selectedSlugs.length <= 2) {
      handleSlotChange(index, '');
      return;
    }
    setSelectedSlugs((prev) => prev.filter((_, i) => i !== index));
  };

  const getSpecValue = (product, normKey) => {
    const match = (product.specifications || []).find(
      (s) => String(s.spec_key || '').trim().toLowerCase() === normKey
    );
    return match ? `${match.spec_value}${match.unit ? ` ${match.unit}` : ''}` : 'Contact us for specifications';
  };

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs
            items={[{ label: 'Products', to: '/products' }, { label: 'Compare Products' }]}
            light
          />
          <div className="mt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
                <Scale className="w-4 h-4" /> Side-by-Side Technical Comparison
              </span>
              <h1 className="text-3xl md:text-4xl font-bold mt-2">Compare Electro Flux Equipments</h1>
              <p className="text-slate-300 mt-2 max-w-2xl text-sm md:text-base">
                Select up to three equipments to compare images, features, industrial applications, and compatible verified specifications.
              </p>
            </div>
            <Link to="/product-finder">
              <Button variant="secondary">Not sure? Try Smart Product Finder</Button>
            </Link>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 space-y-6">
        {/* Product Selector Bar */}
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex flex-wrap items-end gap-4">
            {selectedSlugs.map((slug, idx) => (
              <div key={idx} className="flex-1 min-w-[220px]">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#697586] mb-1.5">
                  Product {idx + 1}
                </label>
                <div className="flex gap-2">
                  <select
                    value={slug}
                    disabled={loadingList}
                    onChange={(e) => handleSlotChange(idx, e.target.value)}
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-[#1C2635] focus:border-[#174A78] focus:outline-none"
                  >
                    <option value="">-- Select Product --</option>
                    {allProducts.map((p) => (
                      <option
                        key={p.id}
                        value={p.slug}
                        disabled={selectedSlugs.includes(p.slug) && slug !== p.slug}
                      >
                        {p.name} ({p.category?.name || 'Equipment'})
                      </option>
                    ))}
                  </select>
                  {(selectedSlugs.length > 2 || slug) && (
                    <button
                      type="button"
                      onClick={() => removeSlot(idx)}
                      className="rounded-lg border border-slate-200 p-2.5 text-slate-500 hover:bg-slate-50 hover:text-red-600"
                      title="Remove slot"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}

            {selectedSlugs.length < 3 && (
              <button
                type="button"
                onClick={addThirdSlot}
                className="inline-flex items-center gap-1.5 rounded-lg border border-dashed border-[#174A78] px-4 py-2.5 text-sm font-semibold text-[#174A78] hover:bg-blue-50/50"
              >
                <Plus className="w-4 h-4" /> Add 3rd Product
              </button>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {loadingCompare ? (
          <div className="flex items-center justify-center py-20 bg-white rounded-xl border border-slate-200">
            <Loader2 className="w-6 h-6 animate-spin text-[#174A78] mr-2" />
            <span className="text-sm text-[#697586]">Loading comparison table...</span>
          </div>
        ) : compareData.products.length < 2 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
            <Scale className="w-10 h-10 text-[#174A78] mx-auto mb-3 opacity-80" />
            <h2 className="text-lg font-bold text-[#101D35]">Select at least 2 products to compare</h2>
            <p className="text-sm text-[#697586] mt-1">
              Choose two or three equipments above to view a side-by-side comparison of features, applications, and compatible specifications.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto bg-white rounded-xl border border-slate-200 shadow-sm">
            <table className="w-full min-w-[720px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-[#F4F6F9]">
                  <th className="w-56 p-4 font-semibold text-[#101D35] align-top">Equipment</th>
                  {compareData.products.map((prod) => (
                    <th key={prod.id} className="p-4 align-top border-l border-slate-200">
                      <div className="space-y-3">
                        <div className="aspect-[16/10] w-full overflow-hidden rounded-lg bg-white border border-slate-200 p-2 flex items-center justify-center">
                          <img
                            src={prod.primary_image_url || prod.images?.[0]?.image_url || '/placeholder-equipment.jpg'}
                            alt={prod.name}
                            className="h-full w-full object-contain"
                          />
                        </div>
                        <div>
                          <span className="text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
                            {prod.category?.name}
                          </span>
                          <Link
                            to={`/products/${prod.category?.slug || 'all'}/${prod.slug}`}
                            className="block text-base font-bold text-[#101D35] hover:text-[#174A78] mt-0.5"
                          >
                            {prod.name}
                          </Link>
                        </div>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <Button
                            size="sm"
                            onClick={() => openEnquiryModal({ product: prod })}
                          >
                            Enquire Now
                          </Button>
                          <Link
                            to={`/products/${prod.category?.slug || 'all'}/${prod.slug}`}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-[#174A78] hover:underline py-1.5"
                          >
                            Details <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200">
                {/* Overview */}
                <tr>
                  <td className="p-4 font-semibold text-[#101D35] bg-slate-50/60 align-top">Overview</td>
                  {compareData.products.map((prod) => (
                    <td key={prod.id} className="p-4 text-[#1C2635] align-top border-l border-slate-200">
                      {prod.short_description || prod.introduction || 'Contact us for detailed overview.'}
                    </td>
                  ))}
                </tr>

                {/* Features */}
                <tr>
                  <td className="p-4 font-semibold text-[#101D35] bg-slate-50/60 align-top">Key Features</td>
                  {compareData.products.map((prod) => {
                    const feats = Array.isArray(prod.features_json) ? prod.features_json : [];
                    return (
                      <td key={prod.id} className="p-4 align-top border-l border-slate-200">
                        {feats.length > 0 ? (
                          <ul className="space-y-1.5">
                            {feats.map((f, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-[#1C2635]">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#F28C28] shrink-0 mt-0.5" />
                                <span>{f}</span>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-[#697586]">Information needs confirmation from company.</span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {/* Applications */}
                <tr>
                  <td className="p-4 font-semibold text-[#101D35] bg-slate-50/60 align-top">
                    Industrial Applications
                  </td>
                  {compareData.products.map((prod) => {
                    const apps = Array.isArray(prod.applications_json) ? prod.applications_json : [];
                    return (
                      <td key={prod.id} className="p-4 align-top border-l border-slate-200">
                        {apps.length > 0 ? (
                          <ul className="list-disc pl-4 space-y-1 text-xs text-[#1C2635]">
                            {apps.map((a, i) => (
                              <li key={i}>{a}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-xs text-[#697586]">Contact us for application details.</span>
                        )}
                      </td>
                    );
                  })}
                </tr>

                {/* Compatible Verified Technical Specifications */}
                <tr className="bg-[#101D35]/5">
                  <td colSpan={compareData.products.length + 1} className="px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-[#101D35]">
                    Compatible Verified Technical Specifications
                  </td>
                </tr>

                {compareData.compatibleSpecKeys.length === 0 ? (
                  <tr>
                    <td className="p-4 font-semibold text-[#101D35] bg-slate-50/60">Specifications</td>
                    <td colSpan={compareData.products.length} className="p-4 text-sm text-[#697586] border-l border-slate-200">
                      These equipment types have distinct specification parameters or specifications require confirmation. Please{' '}
                      <Link to="/contact-us" className="text-[#174A78] font-semibold underline">
                        contact our engineering team
                      </Link>{' '}
                      for exact custom sizing and ratings.
                    </td>
                  </tr>
                ) : (
                  compareData.compatibleSpecKeys.map((spec) => (
                    <tr key={spec.key}>
                      <td className="p-4 font-medium text-[#101D35] bg-slate-50/60">{spec.label}</td>
                      {compareData.products.map((prod) => (
                        <td key={prod.id} className="p-4 text-[#1C2635] border-l border-slate-200">
                          {getSpecValue(prod, spec.key)}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
