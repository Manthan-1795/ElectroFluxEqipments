import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Quote, Loader2, ArrowRight } from 'lucide-react';
import { fetchPublicClients, fetchPublicTestimonials } from '../api/publicApi';
import { useModal } from '../context/ModalContext';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import SeoHead from '../components/common/SeoHead';

export default function ClientsPage() {
  const { openEnquiryModal } = useModal();
  const [clients, setClients] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [cRes, tRes] = await Promise.all([
          fetchPublicClients(),
          fetchPublicTestimonials().catch(() => ({ data: [] })),
        ]);
        setClients(cRes?.data || []);
        setTestimonials(tRes?.data || []);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="bg-[#F4F6F9] min-h-screen pb-16">
      <SeoHead
        title="Our Clients"
        description="Trusted by leading cement, steel, power, foundry, and mining enterprises across India and global export markets."
        canonicalPath="/clients"
        breadcrumbs={[{ label: 'Clients' }]}
      />

      <div className="bg-[#101D35] text-white py-12">
        <div className="container-industrial">
          <Breadcrumbs items={[{ label: 'Clients' }]} light />
          <div className="mt-4 max-w-3xl">
            <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
              <Building2 className="w-4 h-4" /> Industrial Partnerships
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mt-2">Our Valued Clients</h1>
            <p className="text-slate-300 mt-2 text-sm md:text-base">
              Supplying heavy-duty electromagnets, magnetic separators, and vibratory equipment to leading plants across India, Africa, Gulf countries, and South Asia.
            </p>
          </div>
        </div>
      </div>

      <div className="container-industrial mt-8 space-y-12">
        {loading ? (
          <div className="bg-white rounded-xl border border-slate-200 p-16 flex items-center justify-center">
            <Loader2 className="w-6 h-6 animate-spin text-[#174A78] mr-2" />
            <span className="text-sm text-[#697586]">Loading verified clients...</span>
          </div>
        ) : (
          <>
            <section className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold text-[#101D35]">Verified Client Organizations</h2>
                  <p className="text-sm text-[#697586] mt-1">
                    80% repeat customer rate backed by ISO 9001:2015 manufacturing and a 1-year service warranty.
                  </p>
                </div>
                <Link
                  to="/industries"
                  className="inline-flex items-center gap-1 text-sm font-semibold text-[#174A78] hover:underline"
                >
                  Explore Industries Served <ArrowRight className="w-4 h-4" />
                </Link>
              </div>

              {clients.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-[#697586]">
                  No client records published yet.
                </div>
              ) : (
                <div className="grid gap-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                  {clients.map((client) => (
                    <div
                      key={client.id}
                      className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col items-center justify-center text-center gap-3 hover:border-[#174A78] transition"
                    >
                      {client.logo_url ? (
                        <img
                          src={client.logo_url}
                          alt={client.company_name || client.name}
                          loading="lazy"
                          decoding="async"
                          className="h-14 w-auto object-contain"
                        />
                      ) : (
                        <Building2 className="w-8 h-8 text-[#174A78]" />
                      )}
                      <span className="text-xs font-semibold text-[#101D35]">
                        {client.company_name || client.name}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-5">
              <h2 className="text-2xl font-bold text-[#101D35]">Customer Testimonials</h2>
              {testimonials.length === 0 ? (
                <div className="bg-white rounded-xl border border-slate-200 p-8 text-center text-sm text-[#697586]">
                  Verified customer testimonials will appear here once published by Electro Flux.
                </div>
              ) : (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col justify-between gap-4"
                    >
                      <div>
                        <Quote className="w-6 h-6 text-[#F28C28] mb-3" />
                        <p className="text-sm text-[#1C2635] leading-relaxed">&ldquo;{t.quote}&rdquo;</p>
                      </div>
                      <div className="border-t border-slate-100 pt-3">
                        <p className="text-sm font-bold text-[#101D35]">{t.client_name}</p>
                        <p className="text-xs text-[#697586]">
                          {[t.designation, t.company_name || t.company].filter(Boolean).join(' • ')}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        <section className="bg-[#101D35] text-white rounded-2xl p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold">Partner with Electro Flux Equipments</h2>
            <p className="text-sm text-slate-300 mt-1">
              Discuss your magnetic separation, lifting, or vibratory equipment requirements with our team.
            </p>
          </div>
          <Button onClick={() => openEnquiryModal({})}>Request a Quote</Button>
        </section>
      </div>
    </div>
  );
}
