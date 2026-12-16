import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Award,
  Building2,
  CheckCircle2,
  Cpu,
  Factory,
  Flame,
  Gem,
  Globe2,
  Hammer,
  Layers,
  Mountain,
  Recycle,
  RefreshCw,
  ShieldCheck,
  Wheat,
  Wrench,
  Zap,
} from "lucide-react";
import { fetchHomeData } from "../api/publicApi";
import { useModal } from "../context/ModalContext";
import Button from "../components/common/Button";
import SectionHeading from "../components/common/SectionHeading";
import LoadingState from "../components/common/LoadingState";
import ErrorState from "../components/common/ErrorState";
import CategoryCard from "../components/products/CategoryCard";
import ProductCard from "../components/products/ProductCard";
import IndustryCard from "../components/industries/IndustryCard";
import FaqAccordion from "../components/home/FaqAccordion";
import SeoHead from "../components/common/SeoHead";
import Reveal from "../components/common/Reveal";

const ICON_MAP = {
  Hammer,
  Flame,
  Recycle,
  Zap,
  Mountain,
  Gem,
  Factory,
  Building2,
  RefreshCw,
  Layers,
  Wheat,
};

const WHY_CHOOSE_ITEMS = [
  {
    icon: ShieldCheck,
    title: "ISO 9001:2015 Certified Quality",
    description:
      "Strict quality control using IS 4491-1994 steel castings, IS-276:2000 manganese bumper plates, and Class H DFGC insulated coils.",
  },
  {
    icon: Award,
    title: "1-Year Service Warranty",
    description:
      'Industry-distinct 1-year warranty on manufactured equipment and repaired electromagnets, reflecting "fit and forgotten" durability.',
  },
  {
    icon: CheckCircle2,
    title: "80% Repeat Customer Rate",
    description:
      "Long-term industrial partnerships built on consistent performance, dependable after-sales support, and workable delivery timelines.",
  },
  {
    icon: Wrench,
    title: "Custom Application Engineering",
    description:
      "Tailored magnet diameters, coil voltages, duty cycles, and separator configurations based on thorough shop-floor analysis.",
  },
  {
    icon: Cpu,
    title: "Continuous R&D & Innovation",
    description:
      "Ongoing investment in technological upgradation, SCR/IGBT control panels, and high-gradient magnetic circuits.",
  },
  {
    icon: Globe2,
    title: "India & Global Export Footprint",
    description:
      "Serving major industrial plants across India, Africa, the Gulf countries, and South Asian markets since 2005.",
  },
];

const GALLERY_PHOTOS = [
  {
    src: "https://electrofluxpvtltd.com/wp-content/uploads/2024/01/about-image4.webp",
    alt: "Electro Flux manufacturing unit and electromagnet assembly",
    caption: "Heavy-Duty Electromagnet Manufacturing",
  },
  {
    src: "https://electrofluxpvtltd.com/wp-content/uploads/2024/01/about-image3.webp",
    alt: "Industrial lifting magnet fabrication at Chennai facility",
    caption: "Precision Fabrication & Testing",
  },
  {
    src: "https://electrofluxpvtltd.com/wp-content/uploads/2024/03/quality-policy.webp",
    alt: "Quality inspection and testing at Electro Flux",
    caption: "ISO 9001:2015 Quality Assurance",
  },
  {
    src: "https://electrofluxpvtltd.com/wp-content/uploads/2024/04/circular-lifting-electromagnet-service-rewinding.jpg",
    alt: "Circular lifting electromagnet coil rewinding service",
    caption: "Circular Magnet Rewinding & Overhaul",
  },
  {
    src: "https://electrofluxpvtltd.com/wp-content/uploads/2024/01/serv-repair4.png",
    alt: "Industrial magnetic separator setup",
    caption: "Overband & Suspension Separator Setup",
  },
  {
    src: "https://electrofluxpvtltd.com/wp-content/uploads/2024/01/serv-repair7.png",
    alt: "Electromagnet coil winding unit",
    caption: "Class H Coil Winding & Insulation",
  },
];

export default function HomePage() {
  const [homeData, setHomeData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { openEnquiryModal } = useModal();

  const loadHome = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetchHomeData();
      setHomeData(res.data);
    } catch (err) {
      setError(err.message || "Unable to connect to Electro Flux API.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadHome();
  }, []);

  const categories = homeData?.categories || [];
  const featuredProducts = homeData?.featuredProducts || [];
  const industries = homeData?.industries || [];
  const services = homeData?.services || [];
  const clients = homeData?.clients || [];
  const testimonials = homeData?.testimonials || [];
  const faqs = homeData?.faqs || [];

  return (
    <div>
      <SeoHead
        title="Industrial Magnetic & Vibratory Solutions"
        description="Electro Flux Equipments Pvt. Ltd. — ISO 9001:2015 certified manufacturer of lifting electromagnets, excavator magnets, magnetic separators, plate magnets, and vibrating equipments."
        canonicalPath="/"
      />
      {/* SECTION 1 - HERO */}
      <section className="relative bg-[#101D35] text-white overflow-hidden">
        <img
          src="https://electrofluxpvtltd.com/wp-content/uploads/2024/01/inner-banner1.webp"
          alt="Industrial crane operating an Electro Flux lifting electromagnet"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="relative container-industrial py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-7"
            >
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/15 text-xs font-semibold uppercase tracking-wider text-[#F28C28]">
                Established 2005 • ISO 9001:2015 Certified • Chennai, India
              </span>
              <h1 className="mt-4 text-3xl sm:text-4xl lg:text-[42px] font-extrabold text-white leading-tight">
                Engineering Powerful Magnetic Solutions for Modern Industries.
              </h1>
              <p className="mt-3.5 text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
                Electro Flux Equipments Pvt. Ltd. manufactures and exports
                heavy-duty industrial lifting electromagnets, excavator magnets,
                conveyor magnetic separators, and vibrating material handling
                equipment engineered for continuous industrial performance.
              </p>
              <div className="mt-6 flex flex-wrap items-center gap-3.5">
                <Link to="/products">
                  <Button variant="accent" size="md" rightIcon={ArrowRight}>
                    Explore Our Products
                  </Button>
                </Link>
                <Button
                  variant="outline"
                  size="md"
                  className="!bg-transparent !text-white !border-white/40 hover:!bg-white/10"
                  onClick={() => openEnquiryModal({ mode: "quote" })}
                >
                  Request a Quote
                </Button>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: 0.08 }}
              className="lg:col-span-5 grid grid-cols-2 gap-3"
            >
              <div className="rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm p-4">
                <p className="text-lg font-bold text-white">ISO 9001:2015</p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Certified Quality Systems
                </p>
              </div>
              <div className="rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm p-4">
                <p className="text-lg font-bold text-[#F28C28]">
                  1-Year Warranty
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Products &amp; Repaired Magnets
                </p>
              </div>
              <Link
                to="/product-finder"
                className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-sm p-4 transition-colors"
              >
                <p className="text-sm font-bold text-white flex items-center justify-between">
                  <span>Smart Finder</span>
                  <ArrowRight className="w-4 h-4 text-[#F28C28]" />
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Match equipment in 5 steps
                </p>
              </Link>
              <Link
                to="/compare"
                className="rounded-xl bg-white/10 hover:bg-white/15 border border-white/15 backdrop-blur-sm p-4 transition-colors"
              >
                <p className="text-sm font-bold text-white flex items-center justify-between">
                  <span>Compare Models</span>
                  <ArrowRight className="w-4 h-4 text-[#F28C28]" />
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  Side-by-side specs
                </p>
              </Link>
            </motion.div>
          </div>
        </div>
      </section>

      {/* SECTION 2 - COMPANY INTRODUCTION */}
      <section className="bg-white border-b border-slate-200 section-padding">
        <div className="container-industrial grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <Reveal className="lg:col-span-7">
            <SectionHeading
              eyebrow="About Electro Flux"
              title="Over Two Decades of Industrial Magnetic Engineering"
              subtitle="Founded in 2005 in Chennai, Electro Flux Equipments Pvt. Ltd. is an ISO 9001:2015 certified manufacturer, customizer, and exporter serving India, Africa, the Gulf countries, and South Asian markets."
            />
            <p className="mt-4 text-sm sm:text-base text-[#697586] leading-relaxed">
              From steel mills and foundries to coal handling plants and mineral
              beneficiation lines, every Electro Flux system is engineered
              through in-depth shop-floor analysis to maximize operational
              uptime, safety, and ferrous recovery.
            </p>
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200">
                <p className="text-xl font-bold text-[#101D35]">Est. 2005</p>
                <p className="text-xs text-[#697586] mt-0.5">
                  Chennai Headquarters
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200">
                <p className="text-xl font-bold text-[#101D35]">ISO 9001</p>
                <p className="text-xs text-[#697586] mt-0.5">2015 Certified</p>
              </div>
              <div className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200">
                <p className="text-xl font-bold text-[#101D35]">1 Year</p>
                <p className="text-xs text-[#697586] mt-0.5">
                  Service Warranty
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[#F4F6F9] border border-slate-200">
                <p className="text-xl font-bold text-[#101D35]">80%</p>
                <p className="text-xs text-[#697586] mt-0.5">
                  Repeat Customers
                </p>
              </div>
            </div>
            <div className="mt-6">
              <Link
                to="/our-story"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#174A78] hover:text-[#101D35]"
              >
                <span>Read Our Complete Story &amp; Quality Policy</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </Reveal>

          <Reveal className="lg:col-span-5" direction="left">
            <div className="rounded-2xl overflow-hidden border border-slate-200 shadow-card bg-white p-3 flex items-center justify-center">
              <img
                src="https://electrofluxpvtltd.com/wp-content/uploads/2024/01/about-image4.webp"
                alt="Electro Flux manufacturing facility in Ambattur, Chennai"
                loading="lazy"
                decoding="async"
                className="w-full h-80 object-contain"
              />
            </div>
          </Reveal>
        </div>
      </section>

      {/* Dynamic API Content State */}
      {loading ? (
        <section className="container-industrial section-padding">
          <LoadingState variant="cards" count={6} />
        </section>
      ) : error ? (
        <section className="container-industrial section-padding">
          <ErrorState
            title="Unable to Load Homepage Data"
            message={error}
            onRetry={loadHome}
          />
        </section>
      ) : (
        <>
          {/* SECTION 3 - PRODUCT CATEGORIES (ALL 6) */}
          <section className="section-padding">
            <div className="container-industrial">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <SectionHeading
                  eyebrow="Equipment Range"
                  title="Product Categories"
                  subtitle="Six specialized product families covering heavy ferrous lifting, conveyor tramp-iron separation, and vibratory material handling."
                />
                <Link to="/products">
                  <Button variant="outline" size="sm" rightIcon={ArrowRight}>
                    {(() => {
                      const total = categories.reduce(
                        (sum, c) => sum + Number(c.productCount || 0),
                        0,
                      );
                      return total > 0
                        ? `View All ${total} Products`
                        : "View All Products";
                    })()}
                  </Button>
                </Link>
              </div>
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((cat) => (
                  <CategoryCard key={cat.id || cat.slug} {...cat} />
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 4 - FEATURED PRODUCTS */}
          <section className="bg-white border-y border-slate-200 section-padding">
            <div className="container-industrial">
              <SectionHeading
                eyebrow="Flagship Systems"
                title="Featured Industrial Equipment"
                subtitle="Proven magnetic and vibratory machinery engineered for continuous-duty industrial environments."
              />
              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {featuredProducts.map((prod) => (
                  <ProductCard
                    key={prod.id || prod.slug}
                    name={prod.name}
                    category={prod.category?.name}
                    description={prod.short_description}
                    imageUrl={prod.primary_image_url}
                    to={prod.route_path}
                  />
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 5 - INDUSTRIES SERVED (ALL 11) */}
          <section className="section-padding">
            <div className="container-industrial">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <SectionHeading
                  eyebrow="Sectors We Serve"
                  title="Trusted Across Core Heavy Industries"
                  subtitle="Dedicated magnetic separation and lifting solutions tailored for eleven core industrial sectors."
                />
                <Link to="/industries">
                  <Button variant="outline" size="sm" rightIcon={ArrowRight}>
                    Explore Industries
                  </Button>
                </Link>
              </div>
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
                {industries.map((ind) => {
                  const IconComponent = ICON_MAP[ind.icon_name] || Factory;
                  return (
                    <IndustryCard
                      key={ind.id || ind.slug}
                      name={ind.name}
                      description={ind.description}
                      icon={IconComponent}
                      equipmentCount={ind.equipment_count}
                      to={`/industry/${ind.slug}`}
                    />
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 6 - WHY CHOOSE ELECTRO FLUX */}
          <section className="bg-[#101D35] text-white section-padding">
            <div className="container-industrial">
              <div className="max-w-3xl">
                <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-[#F28C28]">
                  <span className="h-0.5 w-5 bg-[#F28C28] inline-block" />
                  Engineering Advantage
                </span>
                <h2 className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-bold text-white">
                  Why Industries Choose Electro Flux
                </h2>
                <p className="mt-3 text-sm sm:text-base text-slate-300">
                  Built on ISO 9001:2015 manufacturing standards, responsive
                  technical support, and long-term equipment reliability.
                </p>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {WHY_CHOOSE_ITEMS.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-xl bg-white/5 border border-white/10 p-6 hover:bg-white/10 transition-colors"
                    >
                      <Icon className="w-6 h-6 text-[#F28C28]" />
                      <h3 className="mt-4 text-lg font-bold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* SECTION 7 - SERVICES */}
          <section className="bg-white border-b border-slate-200 section-padding">
            <div className="container-industrial">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <SectionHeading
                  eyebrow="Lifecycle Support"
                  title="Electromagnet Repair, Maintenance &amp; Coil Rewinding"
                  subtitle="On-site and in-works servicing for both Electro Flux and third-party electromagnets—turning non-productive scrap back into reliable assets within two weeks."
                />
                <div className="flex flex-wrap gap-3">
                  <Link to="/services">
                    <Button variant="outline" size="sm">
                      Service Scope
                    </Button>
                  </Link>
                  <Link to="/service-and-repair-work">
                    <Button variant="primary" size="sm" rightIcon={ArrowRight}>
                      Request Repair
                    </Button>
                  </Link>
                </div>
              </div>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                {services.map((svc) => (
                  <div
                    key={svc.id || svc.slug}
                    className="rounded-xl border border-slate-200 bg-[#F4F6F9] p-6 flex items-start gap-4"
                  >
                    <div className="w-10 h-10 rounded-lg bg-[#101D35] text-[#F28C28] flex items-center justify-center shrink-0">
                      <Wrench className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-[#101D35]">
                        {svc.name}
                      </h3>
                      <p className="mt-1.5 text-sm text-[#697586] leading-relaxed">
                        {svc.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 8 - MANUFACTURING AND GALLERY */}
          <section className="section-padding">
            <div className="container-industrial">
              <SectionHeading
                eyebrow="Facility & Craftsmanship"
                title="Manufacturing &amp; Workshop Gallery"
                subtitle="Genuine photographs from our Ambattur, Chennai manufacturing unit and coil rewinding operations."
              />
              <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {GALLERY_PHOTOS.map((photo) => (
                  <div
                    key={photo.src}
                    className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-card"
                  >
                    <div className="bg-white p-2 h-56 flex items-center justify-center">
                      <img
                        src={photo.src}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="px-4 py-3 border-t border-slate-100">
                      <p className="text-sm font-semibold text-[#101D35]">
                        {photo.caption}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 9 - CLIENTS */}
          <section className="bg-white border-y border-slate-200 section-padding">
            <div className="container-industrial">
              <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <SectionHeading
                  eyebrow="Our Clients"
                  title="Trusted by Leading Industrial Enterprises"
                  subtitle="Delivering reliable lifting and separation systems to public-sector and private industrial leaders."
                />
                <Link to="/clients">
                  <Button variant="outline" size="sm" rightIcon={ArrowRight}>
                    {clients.length > 0
                      ? `View All ${clients.length} Clients`
                      : "View All Clients"}
                  </Button>
                </Link>
              </div>
              <div className="mt-10 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
                {clients.map((client) => (
                  <div
                    key={client.id || client.company_name}
                    className="bg-[#F4F6F9] rounded-xl border border-slate-200 p-4 flex items-center justify-center h-24"
                  >
                    <img
                      src={client.logo_url}
                      alt={client.company_name}
                      title={client.company_name}
                      loading="lazy"
                      className="max-h-12 max-w-full object-contain"
                    />
                  </div>
                ))}
              </div>
            </div>
          </section>

          {/* SECTION 10 - TESTIMONIALS (STRICTLY VERIFIED ONLY) */}
          <section className="section-padding">
            <div className="container-industrial">
              <SectionHeading
                eyebrow="Customer Feedback"
                title="Verified Client Feedback"
                align="center"
              />
              {testimonials.length > 0 ? (
                <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-6">
                  {testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="bg-white rounded-xl border border-slate-200 p-6 shadow-card"
                    >
                      <p className="text-sm text-[#1C2635] italic leading-relaxed">
                        "{t.quote}"
                      </p>
                      <div className="mt-4 pt-3 border-t border-slate-100">
                        <p className="text-sm font-bold text-[#101D35]">
                          {t.client_name}
                        </p>
                        <p className="text-xs text-[#697586]">
                          {[t.designation, t.company_name]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-8 max-w-2xl mx-auto bg-white rounded-xl border border-slate-200 p-8 text-center shadow-card">
                  <p className="text-sm text-[#697586] leading-relaxed">
                    Electro Flux maintains an 80% repeat customer rate across
                    steel, foundry, cement, power, and mining plants. Client
                    reference lists and verified project case studies are
                    available from our sales engineering team upon request.
                  </p>
                  <div className="mt-5">
                    <Link to="/clients">
                      <Button variant="outline" size="sm">
                        View Our Client Portfolio
                      </Button>
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* SECTION 11 - FAQs */}
          <section className="bg-white border-t border-slate-200 section-padding">
            <div className="container-industrial max-w-4xl">
              <SectionHeading
                eyebrow="Frequently Asked Questions"
                title="Technical &amp; Product FAQs"
                align="center"
              />
              <div className="mt-10">
                <FaqAccordion faqs={faqs} />
              </div>
            </div>
          </section>
        </>
      )}

      {/* SECTION 12 - FINAL CTA */}
      <section className="bg-[#174A78] text-white py-16">
        <div className="container-industrial flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-white">
              Let&apos;s Find the Right Magnetic Solution for Your Industry.
            </h2>
            <p className="mt-2 text-sm sm:text-base text-slate-200">
              Share your crane capacity, conveyor width, material
              characteristics, or repair details with our Chennai engineering
              team.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <Button
              variant="accent"
              size="lg"
              rightIcon={ArrowRight}
              onClick={() => openEnquiryModal({ mode: "quote" })}
            >
              Request a Quote
            </Button>
            <Link to="/contact-us">
              <Button
                variant="outline"
                size="lg"
                className="!bg-transparent !text-white !border-white/40 hover:!bg-white/10"
              >
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
