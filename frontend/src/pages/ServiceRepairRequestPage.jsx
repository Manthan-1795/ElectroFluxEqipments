import { Link } from 'react-router-dom';
import { Wrench, CheckCircle2, ArrowRight, ShieldCheck } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import EnquiryForm from '../components/forms/EnquiryForm';
import SeoHead from '../components/common/SeoHead';

const REPAIR_CAPABILITIES = [
  'Electromagnet repair & complete refurbishment',
  'Coil replacement & Class H / Class C coil rewinding',
  'Magnet cleaning & shell restoration',
  'Thermal & electrical insulation work',
  'On-site emergency repair & field diagnostics',
  'Load testing, Megger insulation & final inspection',
];

export default function ServiceRepairRequestPage() {
  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <SeoHead
        title="Service & Repair Work Request"
        description="Request in-works or on-site electromagnet repair, coil rewinding, insulation work, and inspection services backed by a 1-year service warranty."
        canonicalPath="/service-and-repair-work"
        breadcrumbs={[
          { label: 'Services', to: '/services' },
          { label: 'Service & Repair Work Request' },
        ]}
      />

      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs
            items={[
              { label: 'Services', to: '/services' },
              { label: 'Service & Repair Work Request' },
            ]}
            light
          />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
              <Wrench className="w-4 h-4" /> In-Works &amp; On-Site Maintenance
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">
              Service &amp; Repair Work Request
            </h1>
            <p className="text-slate-300 mt-2 text-sm md:text-base">
              Submit your electromagnet or magnetic separator repair details. We service both Electro Flux and third-party industrial magnets with a 1-year service warranty.
            </p>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
            <h2 className="text-xl font-bold text-[#101D35]">Repair &amp; Rewinding Capabilities</h2>
            <ul className="space-y-2.5">
              {REPAIR_CAPABILITIES.map((cap, idx) => (
                <li key={idx} className="flex items-start gap-2.5 text-sm text-[#1C2635]">
                  <CheckCircle2 className="w-4 h-4 text-[#F28C28] shrink-0 mt-0.5" />
                  <span>{cap}</span>
                </li>
              ))}
            </ul>
            <div className="pt-2 border-t border-slate-100">
              <Link
                to="/services"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#174A78] hover:underline"
              >
                Explore all service workflows <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="bg-[#101D35] text-white rounded-xl p-6 space-y-2">
            <div className="flex items-center gap-2 text-[#F28C28] font-bold text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>1-Year Service Warranty</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Repaired and rewound industrial electromagnets are thoroughly tested and backed by Electro Flux&apos;s 1-year service warranty.
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 p-6 md:p-8 shadow-sm">
          <h2 className="text-xl font-bold text-[#101D35] mb-1">Request Service / Repair Quote</h2>
          <p className="text-xs text-[#697586] mb-5">
            Provide your equipment model, make, and observed fault so our service engineers can respond promptly.
          </p>
          <EnquiryForm mode="service" defaultProductName="Electromagnet Repair & Maintenance" />
        </div>
      </div>
    </div>
  );
}
