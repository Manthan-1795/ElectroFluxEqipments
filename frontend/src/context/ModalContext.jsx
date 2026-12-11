import { createContext, useContext, useState } from 'react';

const ModalContext = createContext(null);

export function ModalProvider({ children }) {
  const [enquiryModal, setEnquiryModal] = useState({
    isOpen: false,
    mode: 'quote', // 'quote' | 'brochure'
    productName: '',
    categoryName: '',
  });

  const openEnquiryModal = (options = {}) => {
    setEnquiryModal({
      isOpen: true,
      mode: options.mode || 'quote',
      productName: options.productName || '',
      categoryName: options.categoryName || '',
    });
  };

  const closeEnquiryModal = () => {
    setEnquiryModal((prev) => ({ ...prev, isOpen: false }));
  };

  return (
    <ModalContext.Provider value={{ enquiryModal, openEnquiryModal, closeEnquiryModal }}>
      {children}
    </ModalContext.Provider>
  );
}

export const useModal = () => {
  const ctx = useContext(ModalContext);
  if (!ctx) throw new Error('useModal must be used within ModalProvider');
  return ctx;
};
