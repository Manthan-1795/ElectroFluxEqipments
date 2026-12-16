import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ClipboardCheck, ShieldCheck } from 'lucide-react';
import { fetchIndustryBySlug } from '../api/publicApi';
import { useModal } from '../context/ModalContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import SectionHeading from '../components/common/SectionHeading';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import ProductCard from '../components/products/ProductCard';
import FaqAccordion from '../components/home/FaqAccordion';

export default function IndustryDetailPage() {
  const { slug } = useParams();
  const [industry, setIndustry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { openEnquiryModal } = useModal();

  useDocumentTitle(
    industry?.name || 'Industry Solutions',
    industry?.description || 'Industrial magnetic separation and lifting solutions.'
  );

  const loadIndustry = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchIndustryBySlug(slug);
      setIndustry(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load industry details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadIndustry();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (loading) {
    return (
      <div className="container-industrial py-16">
        <LoadingState message="Loading industry solutions..." />
      </div>
    );
  }

  if (error || !industry) {
    return (
      <div className="container-industrial py-16">
        <ErrorState title="Industry Not Found" message={error} onRetry={loadIndustry} />
      </div>
    );
  }

  const requirements = Array.isArray(industry.requirements_json) ? industry.requirements_json : [];
  const applications = Array.isArray(industry.applications_json) ? industry.applications_json : [];
  const whyChoose = Array.isArray(industry.why_choose_json) ? industry.why_choose_json : [];
  const images = Array.isArray(industry.images_json) ? industry.images_json : [];
  const faqs = Array.isArray(industry.faqs_json) ? industry.faqs_json : [];
  const products = Array.isArray(industry.recommendedProducts) ? industry.recommendedProducts : [];

  return (
    <div className="bg-[#F4F6F9] pb-20">
      {/* Banner */}
      <div className="bg-[#101D35] text-white py-12 border-b border-slate-800">
        <div className="container-industrial">
          <Breadcrumbs
            className="!text-slate-300 mb-4 [&_span]:text-white [&_a:hover]:text-[#F28C28]"
            items={[
              { label: 'Industries', to: '/industries' },
              { label: industry.name },
            ]}
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-white max-w-4xl">
            {industry.hero_title || industry.name}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            {industry.overview || industry.description}
          </p>
          <div className="mt-6">
            <Button
              variant="accent"
              size="lg"
              rightIcon={ArrowRight}
              onClick={() =>
                openEnquiryModal({
                  mode: 'quote',
                  productName: `${industry.name} Magnetic Solution`,
                })
              }
            >
              Request an Enquiry
            </Button>
          </div>
        </div>
      </div>

      <div className="container-industrial pt-12 space-y-14">
        {/* Requirements & Applications */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <h2 className="text-xl font-bold text-[#101D35] flex items-center gap-2">
              <ClipboardCheck className="w-5 h-5 text-[#174A78]" />
              Common Industrial Requirements
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#1C2635]">
              {requirements.map((req) => (
                <li key={req} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#174A78] mt-2 shrink-0" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <h2 className="text-xl font-bold text-[#101D35] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#F28C28]" />
              Equipment Applications
            </h2>
            <ul className="mt-4 space-y-3 text-sm text-[#1C2635]">
              {applications.map((app) => (
                <li key={app} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F28C28] mt-2 shrink-0" />
                  <span>{app}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Supporting Photographs */}
        {images.length > 0 && (
          <section>
            <SectionHeading eyebrow="In Operation" title={`${industry.name} Installations`} />
            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-6">
              {images.map((img) => (
                <div
                  key={img.url}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-card p-3 flex items-center justify-center h-64"
                >
                  <img
                    src={img.url}
                    alt={img.alt || industry.name}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-contain"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Relevant / Related Electro Flux Products */}
        {products.length > 0 && (
          <section>
            <SectionHeading
              eyebrow="Recommended Equipment"
              title={`Electro Flux Products for ${industry.name}`}
              subtitle="Engineered and customized to match your plant's material flow, crane capacity, or conveyor belt width."
            />
            <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((prod) => (
                <ProductCard
                  key={prod.id || prod.slug}
                  name={prod.name}
                  category={prod.category?.name}
                  description={prod.short_description}
                  imageUrl={prod.primary_image_url}
                  to={`/products/${prod.category?.slug || 'equipment'}/${prod.slug}`}
                />
              ))}
            </div>
          </section>
        )}

        {/* Why Choose Electro Flux */}
        {whyChoose.length > 0 && (
          <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <h2 className="text-xl font-bold text-[#101D35] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[#174A78]" />
              Why {industry.name} Choose Electro Flux
            </h2>
            <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              {whyChoose.map((point) => (
                <div
                  key={point}
                  className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200 text-sm font-medium text-[#1C2635]"
                >
                  {point}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Industry FAQs */}
        {faqs.length > 0 && (
          <section className="max-w-4xl">
            <SectionHeading eyebrow="FAQs" title={`${industry.name} Questions`} />
            <div className="mt-6">
              <FaqAccordion faqs={faqs} />
            </div>
          </section>
        )}

        {/* CTA */}
        <section className="bg-[#174A78] rounded-2xl p-8 text-white flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl font-bold text-white">
              Need a Custom Solution for {industry.name}?
            </h2>
            <p className="mt-1.5 text-sm text-slate-200">
              Share your material type, throughput, or handling specifications with our engineers.
            </p>
          </div>
          <Button
            variant="accent"
            size="lg"
            rightIcon={ArrowRight}
            onClick={() =>
              openEnquiryModal({
                mode: 'quote',
                productName: `${industry.name} Consultation`,
              })
            }
          >
            Request an Enquiry
          </Button>
        </section>
      </div>
    </div>
  );
}
