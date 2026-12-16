import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Clock, ShieldCheck, Wrench } from 'lucide-react';
import { fetchServices } from '../api/publicApi';
import { useModal } from '../context/ModalContext';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import SectionHeading from '../components/common/SectionHeading';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';

const EQUIPMENT_SERVICED = [
  'Circular Lifting Electromagnet',
  'Rectangular Electromagnet',
  'Excavator Electromagnet',
  'Overband Electro Magnetic Separator (Air Cooled)',
  'Overband Electro Magnetic Separator (Oil Cooled)',
  'Suspension Electromagnet (Air Cooled)',
  'Suspension Electromagnet (Oil Cooled)',
];

const OUR_WORKS_STEPS = [
  'Study of Service Requirement: Sales and service team collects technical data and magnet condition.',
  'Offer and acceptance.',
  'Magnet opening at our Chennai works.',
  'Service / repair work completed within the given time.',
  'Industrial painting.',
  'Serviced magnet looks and performs as a new magnet.',
  'Deliver the magnet in the given time.',
  'Testing and inspection at customer site.',
  'Handover and Service Satisfaction Letter from customer.',
];

const YOUR_SITE_STEPS = [
  'Study of Service Requirement: Sales and service team collects technical data and magnet condition.',
  'Offer and acceptance.',
  'Magnet opening at your site.',
  'Shipment of required coil, spares, and accessories to your site.',
  'Service team completes service / repair work at your site itself.',
  'Industrial painting.',
  'Serviced magnet looks and performs as a new magnet.',
  'Testing and inspection.',
  'Handover and Service Satisfaction Letter from customer.',
];

export default function ServicesPage() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { openEnquiryModal } = useModal();

  useDocumentTitle(
    'Electromagnet Repair & Maintenance Services',
    'On-site and in-works electromagnet repair, coil replacement, coil rewinding, insulation, and testing with a 1-year warranty.'
  );

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchServices();
      setServices(res.data || []);
    } catch (err) {
      setError(err.message || 'Unable to load services.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  return (
    <div className="bg-[#F4F6F9] pb-20">
      <div className="bg-[#101D35] text-white py-12 border-b border-slate-800">
        <div className="container-industrial">
          <Breadcrumbs
            className="!text-slate-300 mb-4 [&_span]:text-white [&_a:hover]:text-[#F28C28]"
            items={[{ label: 'Services' }]}
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-white">
            Electromagnet Service &amp; Repair Solutions
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">
            Complete lifecycle support—including on-site and in-works electromagnet repair, coil
            rewinding, insulation, and testing for both Electro Flux and third-party equipment.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/service-and-repair-work">
              <Button variant="accent" size="lg" rightIcon={ArrowRight}>
                Submit Repair Intake Form
              </Button>
            </Link>
            <Button
              variant="outline"
              size="lg"
              className="!bg-transparent !text-white !border-white/40 hover:!bg-white/10"
              onClick={() => openEnquiryModal({ mode: 'quote', productName: 'Electromagnet Repair Service' })}
            >
              Enquire Now
            </Button>
          </div>
        </div>
      </div>

      <div className="container-industrial pt-12 space-y-14">
        {/* Service Guarantees */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
            <Clock className="w-6 h-6 text-[#F28C28]" />
            <h2 className="mt-3 text-lg font-bold text-[#101D35]">Two-Week Turnaround</h2>
            <p className="mt-1.5 text-sm text-[#697586]">
              Timely repair execution turning non-productive scrap waste back into a productive asset.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
            <ShieldCheck className="w-6 h-6 text-[#174A78]" />
            <h2 className="mt-3 text-lg font-bold text-[#101D35]">One-Year Warranty</h2>
            <p className="mt-1.5 text-sm text-[#697586]">
              Repaired electromagnets perform as new and are backed by a 1-year service warranty.
            </p>
          </div>
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
            <Wrench className="w-6 h-6 text-[#174A78]" />
            <h2 className="mt-3 text-lg font-bold text-[#101D35]">On-Site &amp; Third-Party Support</h2>
            <p className="mt-1.5 text-sm text-[#697586]">
              Eliminate dual transportation costs with on-site repair—available even for non-Electro-Flux magnets.
            </p>
          </div>
        </section>

        {/* All 7 Services from MySQL */}
        <section>
          <SectionHeading
            eyebrow="Capabilities"
            title="Repair, Rewinding &amp; Maintenance Services"
            subtitle="Select a service below to inspect problem identification, step-by-step workflow, and benefits."
          />
          <div className="mt-8">
            {loading ? (
              <LoadingState variant="cards" count={3} />
            ) : error ? (
              <ErrorState title="Unable to Load Services" message={error} onRetry={load} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {services.map((svc) => (
                  <Link
                    key={svc.id || svc.slug}
                    to={`/services/${svc.slug}`}
                    className="group bg-white rounded-xl border border-slate-200 overflow-hidden shadow-card hover:shadow-card-hover hover:border-[#174A78]/40 transition-all flex flex-col"
                  >
                    {svc.images_json?.[0] && (
                      <div className="h-48 bg-white border-b border-slate-100 overflow-hidden p-3 flex items-center justify-center">
                        <img
                          src={svc.images_json[0]}
                          alt={svc.name}
                          loading="lazy"
                          decoding="async"
                          className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500 ease-out"
                        />
                      </div>
                    )}
                    <div className="p-5 flex-1 flex flex-col">
                      <h3 className="text-lg font-bold text-[#101D35] group-hover:text-[#174A78]">
                        {svc.name}
                      </h3>
                      <p className="mt-2 text-sm text-[#697586] flex-1 leading-relaxed">
                        {svc.description}
                      </p>
                      <div className="mt-4 pt-3 border-t border-slate-100 inline-flex items-center gap-1.5 text-sm font-semibold text-[#174A78]">
                        <span>View Service Workflow</span>
                        <ArrowRight className="w-4 h-4" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Equipment Serviced */}
        <section className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
          <h2 className="text-xl font-bold text-[#101D35]">Electromagnetic Equipments Serviced</h2>
          <div className="mt-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {EQUIPMENT_SERVICED.map((item) => (
              <div
                key={item}
                className="flex items-center gap-2.5 p-3 rounded-lg bg-[#F4F6F9] border border-slate-200 text-sm font-medium text-[#1C2635]"
              >
                <CheckCircle2 className="w-4 h-4 text-[#F28C28] shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Scope of Work: Our Works vs Your Site */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <h3 className="text-xl font-bold text-[#101D35]">
              Scope of Work — Our Works (Chennai)
            </h3>
            <ol className="mt-4 space-y-2.5 text-sm text-[#1C2635]">
              {OUR_WORKS_STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#101D35] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <h3 className="text-xl font-bold text-[#101D35]">
              Scope of Work — Your Site (On-Site)
            </h3>
            <ol className="mt-4 space-y-2.5 text-sm text-[#1C2635]">
              {YOUR_SITE_STEPS.map((step, i) => (
                <li key={step} className="flex items-start gap-3">
                  <span className="w-6 h-6 rounded-full bg-[#174A78] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {i + 1}
                  </span>
                  <span className="pt-0.5">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </div>
    </div>
  );
}
