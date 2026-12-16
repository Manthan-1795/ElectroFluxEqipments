import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, CheckCircle2, Wrench } from 'lucide-react';
import { fetchServiceBySlug } from '../api/publicApi';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SectionHeading from '../components/common/SectionHeading';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EnquiryForm from '../components/forms/EnquiryForm';

export default function ServiceDetailPage() {
  const { slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useDocumentTitle(
    service?.name || 'Service Details',
    service?.description || 'Electromagnet repair, rewinding, and maintenance service.'
  );

  const loadService = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchServiceBySlug(slug);
      setService(res.data);
    } catch (err) {
      setError(err.message || 'Unable to load service details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadService();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [slug]);

  if (loading) {
    return (
      <div className="container-industrial py-16">
        <LoadingState message="Loading service workflow..." />
      </div>
    );
  }

  if (error || !service) {
    return (
      <div className="container-industrial py-16">
        <ErrorState title="Service Not Found" message={error} onRetry={loadService} />
      </div>
    );
  }

  const workflowSteps = Array.isArray(service.workflow_steps_json) ? service.workflow_steps_json : [];
  const benefits = Array.isArray(service.benefits_json) ? service.benefits_json : [];

  return (
    <div className="bg-[#F4F6F9] pb-20">
      <div className="bg-[#101D35] text-white py-12 border-b border-slate-800">
        <div className="container-industrial">
          <Breadcrumbs
            className="!text-slate-300 mb-4 [&_span]:text-white [&_a:hover]:text-[#F28C28]"
            items={[
              { label: 'Services', to: '/services' },
              { label: service.name },
            ]}
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-white">{service.name}</h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            {service.overview || service.description}
          </p>
        </div>
      </div>

      <div className="container-industrial pt-12 space-y-12">
        {/* Problem Identification & Benefits */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <h2 className="text-xl font-bold text-[#101D35] flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-[#F28C28]" />
              Problem Identification
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#697586] leading-relaxed">
              {service.problem_identification || 'Contact our service team for magnet diagnostics.'}
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <h2 className="text-xl font-bold text-[#101D35] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#174A78]" />
              Service Benefits
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-[#1C2635]">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-2.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F28C28] mt-2 shrink-0" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Service Workflow */}
        {workflowSteps.length > 0 && (
          <section>
            <SectionHeading
              eyebrow="Process"
              title="Service Execution Workflow"
              subtitle="Documented shop-floor and on-site repair stages."
            />
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {workflowSteps.map((step, idx) => (
                <div
                  key={step.title}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-card flex flex-col"
                >
                  {step.image && (
                    <div className="bg-white border-b border-slate-100 p-2 flex items-center justify-center h-48">
                      <img
                        src={step.image}
                        alt={step.title}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain"
                      />
                    </div>
                  )}
                  <div className="p-4 flex-1">
                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F28C28]">
                      <Wrench className="w-3.5 h-3.5" /> Step {idx + 1}
                    </span>
                    <h3 className="mt-1.5 text-sm font-bold text-[#101D35]">{step.title}</h3>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Service Enquiry Form */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card max-w-2xl">
          <SectionHeading
            eyebrow="Book Service"
            title={`Enquire About ${service.name}`}
            subtitle="Share your magnet make, dimensions, or issue and our service team will respond."
          />
          <div className="mt-6">
            <EnquiryForm mode="quote" defaultProductName={service.name} />
          </div>
        </section>
      </div>
    </div>
  );
}
