import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import Breadcrumbs from '../components/common/Breadcrumbs';
import Button from '../components/common/Button';
import { useModal } from '../context/ModalContext';

export default function PlaceholderPage({ title, category = 'Electro Flux' }) {
  const { openEnquiryModal } = useModal();

  return (
    <div className="container-industrial py-14">
      <Breadcrumbs items={[{ label: category }, { label: title }]} />
      <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-8 sm:p-12 shadow-card max-w-3xl">
        <span className="text-xs font-bold uppercase tracking-widest text-[#F28C28]">{category}</span>
        <h1 className="mt-2 text-3xl font-bold text-[#101D35]">{title}</h1>
        <p className="mt-3 text-sm sm:text-base text-[#697586] leading-relaxed">
          This route is registered and ready for full page implementation in the next phase. You can
          return to the homepage or submit an engineering enquiry right away.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link to="/">
            <Button variant="outline" leftIcon={ArrowLeft}>
              Back to Home
            </Button>
          </Link>
          <Button
            variant="accent"
            rightIcon={ArrowRight}
            onClick={() => openEnquiryModal({ mode: 'quote', productName: title })}
          >
            Request a Quote
          </Button>
        </div>
      </div>
    </div>
  );
}
