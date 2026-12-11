import { Outlet } from 'react-router-dom';
import Navbar from '../components/navigation/Navbar';
import Footer from '../components/navigation/Footer';
import Modal from '../components/common/Modal';
import EnquiryForm from '../components/forms/EnquiryForm';
import { useModal } from '../context/ModalContext';

export default function PublicLayout() {
  const { enquiryModal, closeEnquiryModal } = useModal();

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F6F9] text-[#1C2635]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-[#101D35] focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />

      <Modal
        isOpen={enquiryModal.isOpen}
        onClose={closeEnquiryModal}
        title={enquiryModal.mode === 'brochure' ? 'Download Technical Brochure' : 'Request a Quote'}
        subtitle={
          enquiryModal.productName
            ? `Equipment: ${enquiryModal.productName}`
            : 'Share your requirements with our engineering team'
        }
      >
        <EnquiryForm
          mode={enquiryModal.mode}
          defaultProductName={enquiryModal.productName}
          onSuccess={closeEnquiryModal}
        />
      </Modal>
    </div>
  );
}
