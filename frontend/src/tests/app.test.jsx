import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor, fireEvent } from '@testing-library/react';
import { MemoryRouter, Routes, Route } from 'react-router-dom';
import { ToastProvider } from '../context/ToastContext';
import { ModalProvider } from '../context/ModalContext';
import { AuthProvider } from '../context/AuthContext';
import Navbar from '../components/navigation/Navbar';
import ProductComparePage from '../pages/ProductComparePage';
import ProductFinderPage from '../pages/ProductFinderPage';
import ResourceCentrePage from '../pages/ResourceCentrePage';
import CareersPage from '../pages/CareersPage';
import AdminLoginPage from '../pages/admin/AdminLoginPage';
import ProtectedRoute from '../components/admin/ProtectedRoute';

vi.mock('../api/publicApi', () => ({
  fetchCategories: vi.fn().mockResolvedValue({
    data: [{ id: 1, name: 'Lifting Electromagnets', slug: 'lifting-electromagnets', productCount: 23 }],
  }),
  fetchProducts: vi.fn().mockResolvedValue({
    data: [
      { id: 1, name: 'Circular Lifting Electromagnet', slug: 'circular-lifting-electromagnet', category: { name: 'Lifting Electromagnets', slug: 'lifting-electromagnets' } },
      { id: 2, name: 'Rectangular Lifting Electromagnet', slug: 'rectangular-lifting-electromagnet', category: { name: 'Lifting Electromagnets', slug: 'lifting-electromagnets' } },
    ],
  }),
  fetchProductsCompare: vi.fn().mockResolvedValue({
    data: {
      products: [
        {
          id: 1,
          name: 'Circular Lifting Electromagnet',
          slug: 'circular-lifting-electromagnet',
          short_description: 'Heavy-duty scrap handling magnet',
          features_json: ['High permeability steel shell'],
          applications_json: ['Steel scrap yards'],
          specifications: [{ spec_key: 'Duty Cycle', spec_value: '75%', unit: '' }],
          category: { name: 'Lifting Electromagnets', slug: 'lifting-electromagnets' },
        },
        {
          id: 2,
          name: 'Rectangular Lifting Electromagnet',
          slug: 'rectangular-lifting-electromagnet',
          short_description: 'Plate and billet lifting magnet',
          features_json: ['Deep magnetic penetration'],
          applications_json: ['Steel plates and billets'],
          specifications: [{ spec_key: 'Duty Cycle', spec_value: '75%', unit: '' }],
          category: { name: 'Lifting Electromagnets', slug: 'lifting-electromagnets' },
        },
      ],
      compatibleSpecKeys: [{ key: 'duty cycle', label: 'Duty Cycle' }],
    },
  }),
  fetchIndustries: vi.fn().mockResolvedValue({
    data: [{ id: 1, name: 'Steel Industries', slug: 'steel' }],
  }),
  runProductFinder: vi.fn().mockResolvedValue({
    data: {
      recommendations: [
        {
          product: {
            id: 1,
            name: 'Circular Lifting Electromagnet',
            slug: 'circular-lifting-electromagnet',
            short_description: 'Scrap lifting magnet',
            category: { name: 'Lifting Electromagnets', slug: 'lifting-electromagnets' },
          },
          score: 65,
          matchReasons: ['Matches primary function (lifting) in category Lifting Electromagnets'],
        },
      ],
      disclaimer: 'Final equipment sizing requires engineering review by Electro Flux.',
    },
  }),
  fetchPublicBrochures: vi.fn().mockResolvedValue({
    data: [{ id: 1, title: 'Lifting Electromagnets Brochure', doc_type: 'brochure', file_url: 'https://example.com/a.pdf' }],
  }),
  fetchPublicBlogs: vi.fn().mockResolvedValue({
    data: [{ id: 1, title: 'Maintaining Lifting Magnets', slug: 'maintaining-lifting-magnets', category: 'Maintenance', excerpt: 'Guide' }],
  }),
  fetchPublicFaqs: vi.fn().mockResolvedValue({
    data: [{ id: 1, question: 'Do you repair electromagnets?', answer: 'Yes, we offer complete coil rewinding and repair.' }],
  }),
  fetchPublicCareers: vi.fn().mockResolvedValue({
    data: [{ id: 1, title: 'Electrical Design Engineer', department: 'Engineering', location: 'Chennai, Tamil Nadu', employment_type: 'Full-Time', description: 'Design industrial coils.' }],
  }),
  submitJobApplication: vi.fn().mockResolvedValue({ data: { id: 10 } }),
}));

vi.mock('../api/adminApi', () => ({
  adminGetMe: vi.fn().mockRejectedValue(new Error('Unauthorized')),
  adminLogin: vi.fn().mockResolvedValue({ data: { token: 'fake-token', admin: { id: 1, name: 'Admin', role: 'super_admin' } } }),
}));

function renderWithProviders(ui, initialEntries = ['/']) {
  return render(
    <ToastProvider>
      <ModalProvider>
        <AuthProvider>
          <MemoryRouter initialEntries={initialEntries}>{ui}</MemoryRouter>
        </AuthProvider>
      </ModalProvider>
    </ToastProvider>
  );
}

describe('Electro Flux Frontend Workflows', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('renders Navbar with key navigation links and Request a Quote CTA', () => {
    renderWithProviders(<Navbar />);
    expect(screen.getByText(/Home/i)).toBeInTheDocument();
    expect(screen.getByText(/Request a Quote/i)).toBeInTheDocument();
  });

  it('renders ProductComparePage and displays compatible technical specifications when 2 products are selected', async () => {
    renderWithProviders(
      <ProductComparePage />,
      ['/compare?products=circular-lifting-electromagnet,rectangular-lifting-electromagnet']
    );
    await waitFor(() => {
      expect(screen.getByText('Compatible Verified Technical Specifications')).toBeInTheDocument();
      expect(screen.getByText('Duty Cycle')).toBeInTheDocument();
    });
  });

  it('renders Smart Product Finder 5 questions and shows rule-based recommendation on submit', async () => {
    renderWithProviders(<ProductFinderPage />);
    expect(screen.getByText(/1\. Which industry do you work in\?/i)).toBeInTheDocument();
    expect(screen.getByText(/3\. Do you need lifting, separation or feeding\?/i)).toBeInTheDocument();
    expect(screen.getByText(/5\. What are your operating requirements\?/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Find Matching Equipments/i }));
    await waitFor(() => {
      expect(screen.getByText(/1 Recommended Equipment\(s\)/i)).toBeInTheDocument();
      expect(screen.getByText('Circular Lifting Electromagnet')).toBeInTheDocument();
    });
  });

  it('renders ResourceCentrePage with brochures, blogs, and FAQs', async () => {
    renderWithProviders(<ResourceCentrePage />);
    await waitFor(() => {
      expect(screen.getByText('Lifting Electromagnets Brochure')).toBeInTheDocument();
      expect(screen.getByText('Maintaining Lifting Magnets')).toBeInTheDocument();
      expect(screen.getByText('Do you repair electromagnets?')).toBeInTheDocument();
    });
  });

  it('renders CareersPage with active job listings and application form', async () => {
    renderWithProviders(<CareersPage />);
    await waitFor(() => {
      expect(screen.getByText('Electrical Design Engineer')).toBeInTheDocument();
      expect(screen.getByText(/Submit Your Application/i)).toBeInTheDocument();
    });
  });

  it('redirects unauthenticated users from ProtectedRoute to /admin/login', async () => {
    renderWithProviders(
      <Routes>
        <Route path="/admin/login" element={<AdminLoginPage />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/admin/dashboard" element={<div>Secret Dashboard</div>} />
        </Route>
      </Routes>,
      ['/admin/dashboard']
    );

    await waitFor(() => {
      expect(screen.queryByText('Secret Dashboard')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
    });
  });
});
