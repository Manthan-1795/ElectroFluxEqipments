import { Link } from 'react-router-dom';
import { Award, Building2, CheckCircle2, Factory, Globe2, ShieldCheck, ArrowRight } from 'lucide-react';
import { useModal } from '../context/ModalContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import SeoHead from '../components/common/SeoHead';

const QUALITY_STANDARDS = [
  'ISO 9001:2015 Certified manufacturing and quality control standards.',
  '"Fit and Forgotten" durability engineered for continuous heavy-duty industrial use.',
  '1-Year Service Warranty covering product malfunctions and repaired electromagnets.',
  'Electromagnet body casting grade IS 4491-1994 and high-permeability mild steel bodies.',
  'Magnetizing coils with Double Fiberglass (DFGC) insulation of Class H standard.',
  'High-grade Manganese Steel bumper plates (IS-276:2000) and SS 304 / SS 316 hygienic housings.',
];

export default function OurStoryPage() {
  const { openEnquiryModal } = useModal();

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <SeoHead
        title="Our Story"
        description="Founded in 2005 in Chennai, Electro Flux Equipments Pvt. Ltd. is an ISO 9001:2015 certified manufacturer and exporter of industrial electromagnets, magnetic separators, and vibrating equipment."
        canonicalPath="/our-story"
        breadcrumbs={[{ label: 'Our Story' }]}
      />

      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs items={[{ label: 'Our Story' }]} light />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
              <Award className="w-4 h-4" /> Established 2005 • ISO 9001:2015 Certified
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              Our Story &amp; Engineering Heritage
            </h1>
            <p className="text-slate-300 mt-2 text-sm md:text-base">
              Over two decades of designing, manufacturing, customizing, and servicing industrial magnetic and vibratory material handling equipment in Chennai, India.
            </p>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 space-y-10">
        {/* Company Overview & Key Figures */}
        <section className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm space-y-4">
            <h2 className="text-2xl font-bold text-[#101D35]">Who We Are</h2>
            <p className="text-sm text-[#1C2635] leading-relaxed">
              Founded in <strong>2005</strong> in <strong>Chennai, Tamil Nadu, India</strong>,{' '}
              <strong>Electro Flux Equipments Pvt. Ltd.</strong> is a specialized manufacturer, customizer, supplier, and exporter of industrial electro lifting magnets, excavator electromagnets, conveyor magnets, magnetic separators, plate magnets, and vibrating equipment.
            </p>
            <p className="text-sm text-[#1C2635] leading-relaxed">
              Driven by customer demand for dependable field support, Electro Flux also operates dedicated on-site and in-works electromagnet repair, coil rewinding, and refurbishment services—supporting both Electro Flux systems and third-party industrial magnets with a 1-year service warranty.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <Link to="/products">
                <Button>
                  Explore Our Products <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
              <Button variant="outline" onClick={() => openEnquiryModal({})}>
                Request a Quote
              </Button>
            </div>
          </div>

          <div className="lg:col-span-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#101D35] text-[#F28C28] flex items-center justify-center shrink-0">
                <Globe2 className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#101D35]">Global Export Footprint</h3>
                <p className="text-xs text-[#697586] mt-1 leading-relaxed">
                  Strong presence across India and international markets including Africa, the Gulf countries, and South Asia.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex items-start gap-4">
              <div className="w-11 h-11 rounded-lg bg-[#174A78] text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#101D35]">80% Repeat Customer Rate</h3>
                <p className="text-xs text-[#697586] mt-1 leading-relaxed">
                  Backed by custom application engineering and a 1-year service warranty on products and repaired electromagnets.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Vision & Mission */}
        <section className="bg-[#101D35] text-white rounded-2xl p-6 md:p-8 shadow-sm">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
            Vision &amp; Mission
          </span>
          <blockquote className="mt-3 text-lg md:text-xl font-medium leading-relaxed text-slate-100">
            &ldquo;To further expand our infrastructure globally and gain a stronger global presence through partnerships and tie-ups with successful organizations which promote growth, development, and innovation in the industry.&rdquo;
          </blockquote>
        </section>

        {/* Quality Policy & Engineering Standards */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm">
          <h2 className="text-2xl font-bold text-[#101D35]">
            Quality Policy &amp; Engineering Standards
          </h2>
          <p className="text-sm text-[#697586] mt-1">
            Continuous R&amp;D, shop-floor customization, and verified material specifications.
          </p>
          <div className="mt-6 grid gap-3 md:grid-cols-2">
            {QUALITY_STANDARDS.map((item, idx) => (
              <div key={idx} className="flex items-start gap-2.5 rounded-lg bg-[#F4F6F9] p-3.5 text-sm text-[#1C2635]">
                <CheckCircle2 className="w-4 h-4 text-[#F28C28] shrink-0 mt-0.5" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </section>

        {/* Facilities */}
        <section className="grid gap-6 md:grid-cols-2">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[#174A78] font-bold">
              <Building2 className="w-5 h-5" />
              <h2>Corporate Office</h2>
            </div>
            <p className="text-sm text-[#1C2635]">
              No. 76A (NP), 11th Street, SIDCO Industrial Estate, Ambattur, Chennai – 600 098, Tamil Nadu, India.
            </p>
            <p className="text-xs text-[#697586]">
              Phone: +91 44 2957 0945 / +91 44 2957 0946 • Email: sales@electrofluxpvtltd.com
            </p>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-[#174A78] font-bold">
              <Factory className="w-5 h-5" />
              <h2>Manufacturing Unit</h2>
            </div>
            <p className="text-sm text-[#1C2635]">
              No. 31A/22, 4th Cross Main Road, North Sector, SIDCO Industrial Estate, Ambattur, Chennai – 600 098, Tamil Nadu, India.
            </p>
            <p className="text-xs text-[#697586]">Phone: 044 4218 9128 / 29</p>
          </div>
        </section>
      </div>
    </div>
  );
}
