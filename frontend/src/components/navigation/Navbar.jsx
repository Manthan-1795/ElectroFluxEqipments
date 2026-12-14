import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Magnet,
  Menu,
  X,
  ChevronDown,
  Phone,
  ArrowRight,
  Layers,
  Factory,
  BookOpen,
  FileDown,
  HelpCircle,
  Users,
  Briefcase,
} from 'lucide-react';
import Button from '../common/Button';
import Dropdown from '../common/Dropdown';
import { useModal } from '../../context/ModalContext';
import { fetchCategories } from '../../api/publicApi';

const DEFAULT_CATEGORY_LINKS = [
  { label: 'Lifting Electromagnets', to: '/products/lifting-electromagnets' },
  { label: 'Excavator Electromagnets', to: '/products/excavator-electromagnets' },
  { label: 'Conveyor Magnets', to: '/products/conveyor-magnets' },
  { label: 'Magnetic Separators', to: '/products/magnetic-separators' },
  { label: 'Plate Magnets', to: '/products/plate-magnets' },
  { label: 'Vibrating Equipments', to: '/products/vibrating-equipments' },
];

const INDUSTRY_MENU = [
  { label: 'All Industries', to: '/industries', icon: Factory },
  { label: 'Steel Industries', to: '/industry/steel' },
  { label: 'Foundries', to: '/industry/foundry' },
  { label: 'Scrap Industries', to: '/industry/scrap' },
  { label: 'Captive Power Plants', to: '/industry/captive-power-plants' },
  { label: 'Coal Industry', to: '/industry/coal' },
  { label: 'Cement Industries', to: '/industry/cement' },
  { label: 'Recycling & Plastic', to: '/industry/recycling' },
];

const RESOURCE_MENU = [
  { label: 'Resource Centre', to: '/resources', icon: Layers },
  { label: 'Project Gallery', to: '/gallery', icon: Layers },
  { label: 'Blogs & Technical Guides', to: '/blogs', icon: BookOpen },
  { label: 'FAQs', to: '/faqs', icon: HelpCircle },
  { label: 'Download Brochure', to: '/download-brochure', icon: FileDown },
  { label: 'Clients', to: '/clients', icon: Users },
  { label: 'Careers', to: '/careers', icon: Briefcase },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState(null);
  const [productMenu, setProductMenu] = useState([
    { label: 'All Products', to: '/products', icon: Layers },
    { label: 'Smart Product Finder', to: '/product-finder' },
    { label: 'Compare Products', to: '/compare' },
    ...DEFAULT_CATEGORY_LINKS,
  ]);
  const { openEnquiryModal } = useModal();

  useEffect(() => {
    let active = true;
    Promise.resolve(fetchCategories?.())
      .then((res) => {
        if (!active || !Array.isArray(res?.data) || res.data.length === 0) return;
        const total = res.data.reduce((sum, c) => sum + Number(c.productCount || 0), 0);
        const categoryItems = res.data.map((c) => ({
          label: c.name,
          to: `/products/${c.slug}`,
        }));
        setProductMenu([
          { label: total > 0 ? `All Products (${total})` : 'All Products', to: '/products', icon: Layers },
          { label: 'Smart Product Finder', to: '/product-finder' },
          { label: 'Compare Products', to: '/compare' },
          ...categoryItems,
        ]);
      })
      .catch(() => null);
    return () => {
      active = false;
    };
  }, []);

  const navLinkClass = ({ isActive }) =>
    `text-sm font-medium transition-colors ${
      isActive ? 'text-[#174A78] font-semibold' : 'text-[#1C2635] hover:text-[#174A78]'
    }`;

  const toggleMobileSection = (key) => {
    setMobileSection((prev) => (prev === key ? null : key));
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      {/* Top Utility Strip */}
      <div className="hidden lg:block bg-[#101D35] text-slate-200 text-xs">
        <div className="container-industrial h-9 flex items-center justify-between">
          <p className="text-slate-300">
            ISO 9001:2015 Certified Industrial Magnetic &amp; Vibratory Equipment Manufacturer (Est. 2005)
          </p>
          <div className="flex items-center gap-5">
            <a href="tel:+914429570945" className="inline-flex items-center gap-1.5 hover:text-white transition-colors">
              <Phone className="w-3.5 h-3.5 text-[#F28C28]" />
              <span>+91 44 2957 0945</span>
            </a>
            <a href="mailto:sales@electrofluxpvtltd.com" className="hover:text-white transition-colors">
              sales@electrofluxpvtltd.com
            </a>
          </div>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="container-industrial h-16 lg:h-18 flex items-center justify-between gap-4">
        <Link to="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#101D35] flex items-center justify-center text-[#F28C28]">
            <Magnet className="w-5 h-5" />
          </div>
          <div className="leading-tight">
            <span className="block font-bold text-base sm:text-lg text-[#101D35] tracking-tight">
              ELECTRO FLUX
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-widest text-[#697586]">
              Equipments Pvt. Ltd.
            </span>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Main navigation">
          <NavLink to="/" className={navLinkClass}>
            Home
          </NavLink>
          <NavLink to="/our-story" className={navLinkClass}>
            About Us
          </NavLink>
          <Dropdown label="Products" items={productMenu} />
          <Dropdown label="Industries" items={INDUSTRY_MENU} />
          <NavLink to="/services" className={navLinkClass}>
            Services
          </NavLink>
          <Dropdown label="Resources" items={RESOURCE_MENU} />
          <NavLink to="/contact-us" className={navLinkClass}>
            Contact
          </NavLink>
        </nav>

        {/* Desktop CTA + Mobile Toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:block">
            <Button
              variant="accent"
              size="sm"
              rightIcon={ArrowRight}
              onClick={() => openEnquiryModal({ mode: 'quote' })}
            >
              Request a Quote
            </Button>
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="lg:hidden p-2 rounded-lg text-[#101D35] hover:bg-slate-100 transition-colors"
          >
            {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="lg:hidden border-t border-slate-200 bg-white overflow-hidden"
          >
            <div className="container-industrial py-4 space-y-1 max-h-[75vh] overflow-y-auto">
              <Link
                to="/"
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-[#1C2635] hover:text-[#174A78]"
              >
                Home
              </Link>
              <Link
                to="/our-story"
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-[#1C2635] hover:text-[#174A78]"
              >
                About Us
              </Link>

              {[
                { key: 'products', label: 'Products', items: productMenu },
                { key: 'industries', label: 'Industries', items: INDUSTRY_MENU },
                { key: 'resources', label: 'Resources', items: RESOURCE_MENU },
              ].map((group) => (
                <div key={group.key} className="border-t border-slate-100 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleMobileSection(group.key)}
                    className="w-full flex items-center justify-between py-2.5 text-sm font-medium text-[#1C2635]"
                  >
                    <span>{group.label}</span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform ${
                        mobileSection === group.key ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {mobileSection === group.key && (
                    <div className="pl-3 pb-2 space-y-1">
                      {group.items.map((item) => (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setMobileOpen(false)}
                          className="block py-1.5 text-sm text-[#697586] hover:text-[#174A78]"
                        >
                          {item.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ))}

              <Link
                to="/services"
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-[#1C2635] hover:text-[#174A78] border-t border-slate-100"
              >
                Services
              </Link>
              <Link
                to="/contact-us"
                onClick={() => setMobileOpen(false)}
                className="block py-2.5 text-sm font-medium text-[#1C2635] hover:text-[#174A78] border-t border-slate-100"
              >
                Contact
              </Link>

              <div className="pt-3 border-t border-slate-200">
                <Button
                  variant="accent"
                  className="w-full"
                  rightIcon={ArrowRight}
                  onClick={() => {
                    setMobileOpen(false);
                    openEnquiryModal({ mode: 'quote' });
                  }}
                >
                  Request a Quote
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
