import { Building2, Mail, MapPin, Phone, UserCheck } from 'lucide-react';
import useDocumentTitle from '../hooks/useDocumentTitle';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SectionHeading from '../components/common/SectionHeading';
import EnquiryForm from '../components/forms/EnquiryForm';

const KEY_STAFF = [
  { role: 'General Manager', name: 'K. Palanisamy', phone: '+91 94449 76945', tel: '+919444976945' },
  { role: 'Manager - Marketing', name: 'Ramesh Moharana', phone: '+91 94443 91123', tel: '+919444391123' },
  { role: 'Manager - Projects', name: 'P. Kajendra Kumar', phone: '+91 94443 92388', tel: '+919444392388' },
];

export default function ContactUsPage() {
  useDocumentTitle(
    'Contact Us',
    'Reach Electro Flux Equipments Pvt. Ltd. in Ambattur, Chennai for industrial lifting magnets, magnetic separators, and service enquiries.'
  );

  return (
    <div className="bg-[#F4F6F9] pb-20">
      <div className="bg-[#101D35] text-white py-12 border-b border-slate-800">
        <div className="container-industrial">
          <Breadcrumbs
            className="!text-slate-300 mb-4 [&_span]:text-white [&_a:hover]:text-[#F28C28]"
            items={[{ label: 'Contact Us' }]}
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-white">Contact Electro Flux</h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Our Chennai sales and engineering team is ready to assist with custom magnet sizing,
            quotations, and on-site repair support.
          </p>
        </div>
      </div>

      <div className="container-industrial pt-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Office, Factory & Key Contacts */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-bold text-[#101D35] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#F28C28]" /> Corporate Office
            </h2>
            <p className="text-sm text-[#697586] flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#174A78] shrink-0 mt-1" />
              <span>No. 76A (NP), 11th Street, SIDCO Industrial Estate, Ambattur, Chennai – 600 098.</span>
            </p>
            <div className="text-sm text-[#1C2635] space-y-1.5">
              <p className="flex items-center gap-2">
                <Phone className="w-4 h-4 text-[#174A78]" />
                <a href="tel:+914429570945" className="hover:underline">+91 44 2957 0945</a> /{' '}
                <a href="tel:+914429570946" className="hover:underline">+91 44 2957 0946</a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#174A78]" />
                <a href="mailto:sales@electrofluxpvtltd.com" className="hover:underline">
                  sales@electrofluxpvtltd.com
                </a>
              </p>
              <p className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#174A78]" />
                <a href="mailto:marketing@electrofluxpvtltd.com" className="hover:underline">
                  marketing@electrofluxpvtltd.com
                </a>
              </p>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-3">
            <h2 className="text-lg font-bold text-[#101D35] flex items-center gap-2">
              <Building2 className="w-5 h-5 text-[#174A78]" /> Manufacturing Factory
            </h2>
            <p className="text-sm text-[#697586] flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#174A78] shrink-0 mt-1" />
              <span>
                No. 31A/22, 4th Cross Main Road, North Sector, SIDCO Industrial Estate, Ambattur,
                Chennai – 600 098.
              </span>
            </p>
            <p className="text-sm text-[#1C2635] flex items-center gap-2">
              <Phone className="w-4 h-4 text-[#174A78]" />
              <a href="tel:04442189128" className="hover:underline">044 4218 9128 / 29</a>
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-card space-y-4">
            <h2 className="text-lg font-bold text-[#101D35] flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-[#F28C28]" /> Direct Department Contacts
            </h2>
            <div className="space-y-3">
              {KEY_STAFF.map((s) => (
                <div key={s.name} className="p-3.5 rounded-xl bg-[#F4F6F9] border border-slate-200">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#697586]">{s.role}</p>
                  <p className="text-sm font-bold text-[#101D35] mt-0.5">{s.name}</p>
                  <a href={`tel:${s.tel}`} className="text-sm font-medium text-[#174A78] hover:underline">
                    {s.phone}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Full Customer Enquiry Form */}
        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-card">
          <SectionHeading
            eyebrow="Request a Quotation"
            title="Send Us Your Engineering Enquiry"
            subtitle="Complete the form below to receive a unique enquiry reference number and technical response."
          />
          <div className="mt-6">
            <EnquiryForm mode="quote" />
          </div>
        </div>
      </div>
    </div>
  );
}
