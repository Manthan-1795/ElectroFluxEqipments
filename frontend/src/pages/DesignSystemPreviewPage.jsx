import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  Download,
  Factory,
  Flame,
  Hammer,
  Layers,
  Magnet,
  Search,
  ShieldCheck,
  Wrench,
} from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import SectionHeading from '../components/common/SectionHeading';
import Button from '../components/common/Button';
import Dropdown from '../components/common/Dropdown';
import Modal from '../components/common/Modal';
import LoadingState from '../components/common/LoadingState';
import ErrorState from '../components/common/ErrorState';
import EmptyState from '../components/common/EmptyState';
import ProductCard from '../components/products/ProductCard';
import IndustryCard from '../components/industries/IndustryCard';
import ContactForm from '../components/forms/ContactForm';
import EnquiryForm from '../components/forms/EnquiryForm';
import { useToast } from '../context/ToastContext';
import { useModal } from '../context/ModalContext';

const COLOR_TOKENS = [
  { name: 'Primary Navy', hex: '#101D35', textLight: true },
  { name: 'Secondary Blue', hex: '#174A78', textLight: true },
  { name: 'Accent Orange', hex: '#F28C28', textLight: true },
  { name: 'Pure White', hex: '#FFFFFF', textLight: false },
  { name: 'Background', hex: '#F4F6F9', textLight: false },
  { name: 'Primary Text', hex: '#1C2635', textLight: true },
  { name: 'Muted Text', hex: '#697586', textLight: true },
];

const SAMPLE_PRODUCTS = [
  {
    name: 'Circular Lifting Electro Magnet',
    category: 'Lifting Electromagnets',
    description:
      'High-capacity circular lifting electromagnet engineered with IS 4491-1994 steel casting and Class H DFGC insulated coils for scrap, billets, and plates.',
    imageUrl: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/04/Circular-lifting-magnet.jpg',
    to: '/equipments/lifting-electromagnets/circular-lifting-electro-magnet',
  },
  {
    name: 'Suspension Electro Magnet',
    category: 'Conveyor Magnets',
    description:
      'Air-cooled and oil-cooled suspended electromagnets designed for deep magnetic penetration over high-speed coal, cement, and mineral conveyors.',
    imageUrl: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/06/Suspension-Electromagnet-oil-cooled-type-1.webp',
    to: '/equipments/conveyor-magnets/suspension-electro-magnet',
  },
  {
    name: 'Magnetic Drum Separator',
    category: 'Magnetic Separators',
    description:
      'Continuous self-cleaning permanent and electromagnetic drum separators for dry and wet tramp iron recovery across mining and recycling plants.',
    imageUrl: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/01/magnetic-drum-separator.webp',
    to: '/equipments/magnetic-separators/magnetic-drum-separator',
  },
];

const SAMPLE_INDUSTRIES = [
  {
    name: 'Steel Industries',
    description:
      'Heavy-duty circular and rectangular lifting magnets built for stockyards, furnace charging bays, and continuous mill duty cycles.',
    icon: Hammer,
    equipmentCount: 4,
    to: '/industry/steel',
  },
  {
    name: 'Foundries',
    description:
      'High-temperature scrap handling, furnace feeding, sand tramp iron removal, and slag metal recovery systems.',
    icon: Flame,
    equipmentCount: 6,
    to: '/industry/foundry',
  },
  {
    name: 'Coal & Power Plants',
    description:
      '24x7 tramp iron separation on coal and biomass conveyors to protect crushers, pulverizers, and boilers.',
    icon: Factory,
    equipmentCount: 3,
    to: '/industry/coal',
  },
];

export default function DesignSystemPreviewPage() {
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const { showToast } = useToast();
  const { openEnquiryModal } = useModal();

  return (
    <div className="bg-[#F4F6F9] pb-20">
      {/* Header Banner */}
      <div className="bg-[#101D35] text-white py-12 border-b border-slate-800">
        <div className="container-industrial">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-widest text-[#F28C28]">
            <ShieldCheck className="w-4 h-4" />
            <span>UI Foundation &amp; Component Library</span>
          </div>
          <h1 className="mt-3 text-3xl sm:text-4xl font-bold text-white">
            Electro Flux Design System
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl">
            Industrial engineering visual language, color tokens, typography, navigation, cards, forms,
            dialogs, and feedback states.
          </p>
        </div>
      </div>

      <div className="container-industrial space-y-16 pt-10">
        {/* Breadcrumbs */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
          <p className="text-xs font-bold uppercase tracking-wider text-[#697586] mb-3">
            Breadcrumbs
          </p>
          <Breadcrumbs
            items={[
              { label: 'Resources', to: '/blogs' },
              { label: 'Design System Preview' },
            ]}
          />
        </section>

        {/* Color Palette */}
        <section>
          <SectionHeading
            eyebrow="Brand Tokens"
            title="Color Palette"
            subtitle="High-contrast industrial navy, engineering blue, and safety orange paired with crisp neutral surfaces."
          />
          <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-4">
            {COLOR_TOKENS.map((color) => (
              <div
                key={color.hex}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-card"
              >
                <div
                  className="h-20 w-full border-b border-slate-100"
                  style={{ backgroundColor: color.hex }}
                />
                <div className="p-3">
                  <p className="text-xs font-bold text-[#101D35]">{color.name}</p>
                  <p className="text-xs font-mono text-[#697586] mt-0.5">{color.hex}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Typography & Section Headings */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-8">
          <SectionHeading
            eyebrow="Typography"
            title="Inter Type Scale & Hierarchy"
            subtitle="Clean geometric sans-serif headings paired with legible body copy for technical specifications."
          />
          <div className="space-y-4 border-t border-slate-100 pt-6">
            <div>
              <span className="text-xs font-mono text-[#697586]">H1 / 36px Bold</span>
              <h1 className="text-3xl sm:text-4xl font-bold text-[#101D35]">
                Industrial Lifting &amp; Magnetic Separation Systems
              </h1>
            </div>
            <div>
              <span className="text-xs font-mono text-[#697586]">H2 / 30px Bold</span>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#101D35]">
                Engineered for Continuous Heavy-Duty Operations
              </h2>
            </div>
            <div>
              <span className="text-xs font-mono text-[#697586]">H3 / 20px Bold</span>
              <h3 className="text-xl font-bold text-[#101D35]">
                IS 4491-1994 Steel Casting &amp; Class H Insulation
              </h3>
            </div>
            <div>
              <span className="text-xs font-mono text-[#697586]">Body / 16px Regular + Muted</span>
              <p className="text-base text-[#1C2635] max-w-2xl">
                Electro Flux Equipments Pvt. Ltd. manufactures and exports industrial electromagnets,
                magnetic separators, and vibratory equipment from Chennai, India.
              </p>
              <p className="text-sm text-[#697586] mt-1">
                Muted caption text used for secondary metadata, form hints, and table units.
              </p>
            </div>
          </div>
        </section>

        {/* Buttons & Dropdowns */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-8">
          <SectionHeading
            eyebrow="Interactive Controls"
            title="Buttons &amp; Dropdown Menus"
          />

          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#697586] mb-3">
                Button Variants
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button variant="primary">Primary Navy</Button>
                <Button variant="secondary">Secondary Blue</Button>
                <Button variant="accent" rightIcon={ArrowRight}>
                  Request a Quote
                </Button>
                <Button variant="outline" leftIcon={Download}>
                  Download Brochure
                </Button>
                <Button variant="ghost">Ghost Action</Button>
                <Button variant="primary" loading>
                  Submitting
                </Button>
                <Button variant="outline" disabled>
                  Disabled
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#697586] mb-3">
                  Sizes
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <Button size="sm" variant="secondary">Small</Button>
                  <Button size="md" variant="secondary">Medium</Button>
                  <Button size="lg" variant="secondary">Large</Button>
                </div>
              </div>

              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-[#697586] mb-3">
                  Dropdown Menu
                </p>
                <div className="inline-flex items-center px-4 py-2 rounded-lg border border-slate-200 bg-[#F4F6F9]">
                  <Dropdown
                    label="Select Equipment Category"
                    items={[
                      { label: 'Lifting Electromagnets', icon: Magnet },
                      { label: 'Conveyor Magnets', icon: Layers },
                      { label: 'Repair & Rewinding', icon: Wrench },
                    ]}
                    onSelect={(item) =>
                      showToast({
                        type: 'info',
                        title: 'Category Selected',
                        message: item.label,
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Cards */}
        <section>
          <SectionHeading
            eyebrow="Catalogue"
            title="Product Cards"
            subtitle="Responsive 3-column grid featuring industrial photography, category tags, and direct quote triggers."
          />
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.3 }}
            className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {SAMPLE_PRODUCTS.map((product) => (
              <ProductCard key={product.name} {...product} />
            ))}
          </motion.div>
        </section>

        {/* Industry Cards */}
        <section>
          <SectionHeading
            eyebrow="Sectors Served"
            title="Industry Cards"
            subtitle="Clean Lucide iconography with zero emoji usage and clear equipment recommendations."
          />
          <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
            {SAMPLE_INDUSTRIES.map((ind) => (
              <IndustryCard key={ind.name} {...ind} />
            ))}
          </div>
        </section>

        {/* Modals & Toasts */}
        <section className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card space-y-6">
          <SectionHeading
            eyebrow="Overlays & Feedback"
            title="Modal Dialogs &amp; Toast Notifications"
          />
          <div className="flex flex-wrap gap-3">
            <Button variant="primary" onClick={() => setDemoModalOpen(true)}>
              Open Custom Modal
            </Button>
            <Button
              variant="accent"
              onClick={() =>
                openEnquiryModal({
                  mode: 'brochure',
                  productName: 'Circular Lifting Electro Magnet',
                })
              }
            >
              Open Brochure Modal
            </Button>
            <Button
              variant="outline"
              leftIcon={Bell}
              onClick={() =>
                showToast({
                  type: 'success',
                  title: 'Specification Saved',
                  message: 'Model EF CLM 5 updated successfully.',
                })
              }
            >
              Success Toast
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                showToast({
                  type: 'error',
                  title: 'Connection Error',
                  message: 'Unable to reach MySQL backend.',
                })
              }
            >
              Error Toast
            </Button>
            <Button
              variant="outline"
              onClick={() =>
                showToast({
                  type: 'warning',
                  title: 'Confirmation Needed',
                  message: 'Verify magnet OD and kW before submitting.',
                })
              }
            >
              Warning Toast
            </Button>
          </div>
        </section>

        {/* Forms */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <SectionHeading eyebrow="Lead Capture" title="Contact Form" />
            <div className="mt-6">
              <ContactForm />
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 p-6 sm:p-8 shadow-card">
            <SectionHeading eyebrow="RFQ" title="Product Enquiry Form" />
            <div className="mt-6">
              <EnquiryForm defaultProductName="Suspension Electro Magnet (EF SEM 3)" />
            </div>
          </div>
        </section>

        {/* Loading, Error & Empty States */}
        <section className="space-y-8">
          <SectionHeading
            eyebrow="System Feedback"
            title="Loading, Error &amp; Empty States"
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-card">
              <p className="text-xs font-bold uppercase tracking-wider text-[#697586] mb-2">
                Loading Spinner
              </p>
              <LoadingState variant="spinner" message="Fetching product specifications..." />
            </div>
            <ErrorState
              title="Failed to Load Catalogue"
              message="The API server did not respond in time. Please check your connection and retry."
              onRetry={() =>
                showToast({
                  type: 'info',
                  title: 'Retrying Request',
                  message: 'Reconnecting to /api/v1/health...',
                })
              }
            />
          </div>

          <EmptyState
            icon={Search}
            title="No Matching Equipment Found"
            message="No equipment matched your current filter selection. Clear filters to view all 23 products."
            actionLabel="Reset Filters"
            onAction={() =>
              showToast({
                type: 'info',
                title: 'Filters Cleared',
                message: 'Showing all equipment categories.',
              })
            }
          />

          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#697586] mb-3">
              Skeleton Cards Loading State
            </p>
            <LoadingState variant="cards" count={3} />
          </div>
        </section>
      </div>

      <Modal
        isOpen={demoModalOpen}
        onClose={() => setDemoModalOpen(false)}
        title="Technical Specification Preview"
        subtitle="Reusable Framer Motion modal dialog"
      >
        <p className="text-sm text-[#697586] leading-relaxed">
          This reusable modal supports keyboard Escape dismissal, backdrop click close, scroll locking,
          and responsive sizing across mobile and desktop viewports.
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <Button variant="outline" size="sm" onClick={() => setDemoModalOpen(false)}>
            Close
          </Button>
          <Button variant="primary" size="sm" onClick={() => setDemoModalOpen(false)}>
            Confirm
          </Button>
        </div>
      </Modal>
    </div>
  );
}
