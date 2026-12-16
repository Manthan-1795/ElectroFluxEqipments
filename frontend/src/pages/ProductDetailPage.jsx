import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Cog,
  Download,
  Factory,
  FileText,
  Layers,
  PlayCircle,
  Settings,
} from 'lucide-react';
import { fetchProductBySlug, trackProductPageView } from '../api/publicApi';
import { useModal } from '../context/ModalContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import SectionHeading from '../components/common/SectionHeading';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import ProductCard from '../components/products/ProductCard';
import FaqAccordion from '../components/home/FaqAccordion';
import SeoHead from '../components/common/SeoHead';

function SpecTableSection({ specifications = [], productName, onEnquireModel }) {
  if (!specifications || specifications.length === 0) {
    return (
      <div className="bg-[#F4F6F9] rounded-xl border border-slate-200 p-8 text-center">
        <p className="text-base font-semibold text-[#101D35]">Contact us for specifications</p>
        <p className="mt-1.5 text-sm text-[#697586]">
          Our engineering team provides custom sizing, Gauss ratings, and dimensional drawings based
          on your conveyor, crane, or process requirements.
        </p>
        <div className="mt-4">
          <Button variant="primary" size="sm" onClick={() => onEnquireModel(productName)}>
            Request Technical Datasheet
          </Button>
        </div>
      </div>
    );
  }

  // Group by series_group if present
  const groups = specifications.reduce((acc, row) => {
    const key = row.series_group || 'Standard Models';
    if (!acc[key]) acc[key] = [];
    acc[key].push(row);
    return acc;
  }, {});

  return (
    <div className="space-y-8">
      {Object.entries(groups).map(([groupTitle, rows]) => {
        const columns = Object.keys(rows[0]?.spec_attributes_json || {});
        return (
          <div key={groupTitle} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-card">
            {Object.keys(groups).length > 1 && (
              <div className="px-5 py-3 bg-[#101D35] text-white text-sm font-semibold">
                {groupTitle}
              </div>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-[#F4F6F9] border-b border-slate-200 text-xs font-bold uppercase tracking-wider text-[#101D35]">
                    <th className="py-3.5 px-4">Model</th>
                    {columns.map((col) => (
                      <th key={col} className="py-3.5 px-4 whitespace-nowrap">
                        {col}
                      </th>
                    ))}
                    <th className="py-3.5 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((row) => (
                    <tr key={row.id || row.model_name} className="hover:bg-[#F4F6F9]/60 transition-colors">
                      <td className="py-3 px-4 font-bold text-[#101D35] whitespace-nowrap">
                        {row.model_name}
                      </td>
                      {columns.map((col) => (
                        <td key={col} className="py-3 px-4 text-[#1C2635] whitespace-nowrap">
                          {row.spec_attributes_json?.[col] ?? '—'}
                        </td>
                      ))}
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onEnquireModel(`${productName} (${row.model_name})`)}
                          className="text-xs font-semibold text-[#174A78] hover:text-[#F28C28] transition-colors"
                        >
                          Enquire
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function ProductDetailPage() {
  const { categorySlug, productSlug, slug } = useParams();
  const resolvedSlug = productSlug || slug;

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { openEnquiryModal } = useModal();

  const loadProduct = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchProductBySlug(resolvedSlug);
      const prod = res.data?.product;
      setProduct(prod);
      setRelatedProducts(res.data?.relatedProducts || []);
      const firstImg = prod?.images?.[0]?.image_url || prod?.primary_image_url || '';
      setActiveImage(firstImg);
    } catch (err) {
      setError(err.message || 'Unable to load product details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProduct();
    if (resolvedSlug) {
      trackProductPageView(resolvedSlug).catch(() => null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [resolvedSlug]);

  if (loading) {
    return (
      <div className="container-industrial py-16">
        <LoadingState message="Loading product specifications..." />
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="container-industrial py-16">
        <ErrorState
          title="Product Not Found"
          message={error || 'The requested equipment could not be found.'}
          onRetry={loadProduct}
        />
      </div>
    );
  }

  const gallery =
    product.images && product.images.length > 0
      ? product.images
      : product.primary_image_url
        ? [{ id: 'primary', image_url: product.primary_image_url, alt_text: product.name }]
        : [];

  const features = Array.isArray(product.features_json) ? product.features_json : [];
  const applications = Array.isArray(product.applications_json) ? product.applications_json : [];
  const configurations = Array.isArray(product.configurations_json) ? product.configurations_json : [];
  const brochures = Array.isArray(product.brochures) ? product.brochures : [];
  const faqs = Array.isArray(product.faqs_json) ? product.faqs_json : [];

  return (
    <div className="bg-[#F4F6F9] pb-20">
      <SeoHead
        title={product.name}
        description={product.short_description || product.introduction}
        canonicalPath={`/products/${product.category?.slug || categorySlug}/${product.slug}`}
        image={gallery[0]?.image_url}
        type="product"
        product={product}
        breadcrumbs={[
          { label: 'Products', to: '/products' },
          {
            label: product.category?.name || categorySlug,
            to: `/products/${product.category?.slug || categorySlug}`,
          },
          { label: product.name },
        ]}
      />
      {/* 1. Product Name & Breadcrumb Header */}
      <div className="bg-[#101D35] text-white py-10 border-b border-slate-800">
        <div className="container-industrial">
          <Breadcrumbs
            className="!text-slate-300 mb-4 [&_span]:text-white [&_a:hover]:text-[#F28C28]"
            items={[
              { label: 'Products', to: '/products' },
              {
                label: product.category?.name || categorySlug,
                to: `/products/${product.category?.slug || categorySlug}`,
              },
              { label: product.name },
            ]}
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-white">{product.name}</h1>
          {product.short_description && (
            <p className="mt-2.5 text-sm sm:text-base text-slate-300 max-w-3xl">
              {product.short_description}
            </p>
          )}
        </div>
      </div>

      <div className="container-industrial pt-10 space-y-12">
        {/* 2. Product Images + 3. Product Introduction + 10. Brochure + 11. Request Quotation */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Images */}
          <div className="lg:col-span-6 space-y-3">
            <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-card h-80 sm:h-96 flex items-center justify-center">
              {activeImage ? (
                <img
                  src={activeImage}
                  alt={product.name}
                  className="w-full h-full object-contain p-4"
                />
              ) : (
                <Cog className="w-16 h-16 text-slate-300" />
              )}
            </div>
            {gallery.length > 1 && (
              <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                {gallery.map((img) => (
                  <button
                    key={img.id || img.image_url}
                    type="button"
                    onClick={() => setActiveImage(img.image_url)}
                    className={`rounded-lg border overflow-hidden h-16 bg-white p-1 transition-all ${
                      activeImage === img.image_url
                        ? 'border-[#F28C28] ring-2 ring-[#F28C28]/30'
                        : 'border-slate-200 hover:border-[#174A78]'
                    }`}
                  >
                    <img
                      src={img.image_url}
                      alt={img.alt_text || product.name}
                      className="w-full h-full object-contain rounded"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Introduction & CTAs */}
          <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-[#F28C28]">
                {product.category?.name || 'Industrial Equipment'}
              </span>
              <h2 className="mt-1.5 text-2xl font-bold text-[#101D35]">Product Introduction</h2>
              <p className="mt-3 text-sm sm:text-base text-[#1C2635] leading-relaxed">
                {product.introduction || product.short_description}
              </p>
            </div>

            {/* 4. Working Principle */}
            {product.working_principle && (
              <div className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200">
                <h3 className="text-sm font-bold text-[#101D35] flex items-center gap-2">
                  <Settings className="w-4 h-4 text-[#174A78]" />
                  Working Principle
                </h3>
                <p className="mt-1.5 text-sm text-[#697586] leading-relaxed">
                  {product.working_principle}
                </p>
              </div>
            )}

            {/* 10. Brochure Download & 11. Request Quotation */}
            <div className="pt-2 flex flex-wrap gap-3">
              <Button
                variant="accent"
                size="lg"
                rightIcon={ArrowRight}
                onClick={() =>
                  openEnquiryModal({
                    mode: 'quote',
                    productName: product.name,
                    categoryName: product.category?.name,
                  })
                }
              >
                Request Quotation
              </Button>

              {(product.brochure_pdf_url || brochures.length > 0) && (
                <Button
                  variant="outline"
                  size="lg"
                  leftIcon={Download}
                  onClick={() =>
                    openEnquiryModal({
                      mode: 'brochure',
                      productName: product.name,
                      categoryName: product.category?.name,
                    })
                  }
                >
                  Download Brochure
                </Button>
              )}

              {product.youtube_demo_url && (
                <a
                  href={product.youtube_demo_url}
                  target="_blank"
                  rel="noreferrer"
                >
                  <Button variant="ghost" size="lg" leftIcon={PlayCircle}>
                    Watch Demo
                  </Button>
                </a>
              )}
            </div>

            {brochures.length > 0 && (
              <div className="pt-3 border-t border-slate-100">
                <p className="text-xs font-semibold text-[#697586] mb-2">Available Brochures:</p>
                <div className="flex flex-wrap gap-2">
                  {brochures.map((b) => (
                    <a
                      key={b.id}
                      href={b.file_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#174A78] bg-[#F4F6F9] px-3 py-1.5 rounded-lg border border-slate-200 hover:border-[#174A78]"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>{b.title}</span>
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 5. Main Features & 6. Industrial Applications & 8. Configurations */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
            <h3 className="text-lg font-bold text-[#101D35] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#F28C28]" />
              Main Features
            </h3>
            {features.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm text-[#1C2635]">
                {features.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#174A78] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[#697586]">Contact us for feature details.</p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
            <h3 className="text-lg font-bold text-[#101D35] flex items-center gap-2">
              <Factory className="w-5 h-5 text-[#174A78]" />
              Industrial Applications
            </h3>
            {applications.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm text-[#1C2635]">
                {applications.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F28C28] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[#697586]">Contact us for application details.</p>
            )}
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
            <h3 className="text-lg font-bold text-[#101D35] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#174A78]" />
              Product Configurations
            </h3>
            {configurations.length > 0 ? (
              <ul className="mt-4 space-y-2.5 text-sm text-[#1C2635]">
                {configurations.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#101D35] mt-2 shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-[#697586]">Custom configurations available on request.</p>
            )}
          </div>
        </section>

        {/* 7. Technical Specifications */}
        <section>
          <SectionHeading
            eyebrow="Engineering Data"
            title="Technical Specifications"
            subtitle="Verified model specifications. Contact our engineering team for custom capacities or dimensions."
          />
          <div className="mt-6">
            <SpecTableSection
              specifications={product.specifications}
              productName={product.name}
              onEnquireModel={(label) =>
                openEnquiryModal({
                  mode: 'quote',
                  productName: label,
                  categoryName: product.category?.name,
                })
              }
            />
          </div>
        </section>

        {/* Optional Product FAQs */}
        {faqs.length > 0 && (
          <section className="max-w-4xl">
            <SectionHeading eyebrow="FAQs" title={`${product.name} Questions`} />
            <div className="mt-6">
              <FaqAccordion faqs={faqs} />
            </div>
          </section>
        )}

        {/* 9. Related Products */}
        {relatedProducts.length > 0 && (
          <section className="pt-4 border-t border-slate-200">
            <div className="flex items-center justify-between gap-4">
              <SectionHeading
                eyebrow="Related Equipment"
                title={`More in ${product.category?.name || 'This Category'}`}
              />
              <Link to={`/products/${product.category?.slug || ''}`}>
                <Button variant="outline" size="sm">
                  View Category
                </Button>
              </Link>
            </div>
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {relatedProducts.map((rel) => (
                <ProductCard
                  key={rel.id || rel.slug}
                  name={rel.name}
                  category={rel.category?.name}
                  description={rel.short_description}
                  imageUrl={rel.primary_image_url}
                  to={`/products/${rel.category?.slug || categorySlug}/${rel.slug}`}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
