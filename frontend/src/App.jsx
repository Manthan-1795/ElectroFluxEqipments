import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ToastProvider } from './context/ToastContext';
import { ModalProvider } from './context/ModalContext';
import { AuthProvider } from './context/AuthContext';
import PublicLayout from './layouts/PublicLayout';
import AdminLayout from './layouts/AdminLayout';
import ProtectedRoute from './components/admin/ProtectedRoute';
import LoadingState from './components/common/LoadingState';

// Eagerly load HomePage for fastest initial LCP
import HomePage from './pages/HomePage';

// Route-based code splitting for secondary public pages
const ProductsCataloguePage = lazy(() => import('./pages/ProductsCataloguePage'));
const ProductDetailPage = lazy(() => import('./pages/ProductDetailPage'));
const IndustriesIndexPage = lazy(() => import('./pages/IndustriesIndexPage'));
const IndustryDetailPage = lazy(() => import('./pages/IndustryDetailPage'));
const ServicesPage = lazy(() => import('./pages/ServicesPage'));
const ServiceDetailPage = lazy(() => import('./pages/ServiceDetailPage'));
const DownloadBrochurePage = lazy(() => import('./pages/DownloadBrochurePage'));
const ContactUsPage = lazy(() => import('./pages/ContactUsPage'));
const ProductComparePage = lazy(() => import('./pages/ProductComparePage'));
const ProductFinderPage = lazy(() => import('./pages/ProductFinderPage'));
const ResourceCentrePage = lazy(() => import('./pages/ResourceCentrePage'));
const GalleryPage = lazy(() => import('./pages/GalleryPage'));
const CareersPage = lazy(() => import('./pages/CareersPage'));
const CareerDetailPage = lazy(() => import('./pages/CareerDetailPage'));
const BlogsPage = lazy(() => import('./pages/BlogsPage'));
const BlogDetailPage = lazy(() => import('./pages/BlogDetailPage'));
const DesignSystemPreviewPage = lazy(() => import('./pages/DesignSystemPreviewPage'));
const PlaceholderPage = lazy(() => import('./pages/PlaceholderPage'));
const NotFoundPage = lazy(() => import('./pages/NotFoundPage'));

// Route-based code splitting for Admin Dashboard
const AdminLoginPage = lazy(() => import('./pages/admin/AdminLoginPage'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const ProductsManagerPage = lazy(() => import('./pages/admin/ProductsManagerPage'));
const EnquiriesManagerPage = lazy(() => import('./pages/admin/EnquiriesManagerPage'));
const ApplicationsManagerPage = lazy(() => import('./pages/admin/ApplicationsManagerPage'));
const WebsiteSettingsPage = lazy(() =>
  import('./pages/admin/SettingsAndProfilePages').then((m) => ({ default: m.WebsiteSettingsPage }))
);
const AdminProfilePage = lazy(() =>
  import('./pages/admin/SettingsAndProfilePages').then((m) => ({ default: m.AdminProfilePage }))
);
const CategoriesManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.CategoriesManagerPage }))
);
const IndustriesManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.IndustriesManagerPage }))
);
const ServicesManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.ServicesManagerPage }))
);
const ClientsManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.ClientsManagerPage }))
);
const TestimonialsManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.TestimonialsManagerPage }))
);
const BlogsManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.BlogsManagerPage }))
);
const CareersManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.CareersManagerPage }))
);
const BrochuresManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.BrochuresManagerPage }))
);
const GalleryManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.GalleryManagerPage }))
);
const FaqsManagerPage = lazy(() =>
  import('./pages/admin/AdminResourceRoutes').then((m) => ({ default: m.FaqsManagerPage }))
);

export default function App() {
  return (
    <ToastProvider>
      <ModalProvider>
        <AuthProvider>
          <BrowserRouter>
            <Suspense fallback={<LoadingState message="Loading page..." />}>
              <Routes>
                {/* Admin Routes */}
                <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />
                <Route path="/admin/login" element={<AdminLoginPage />} />
                <Route element={<ProtectedRoute />}>
                  <Route path="/admin" element={<AdminLayout />}>
                    <Route path="dashboard" element={<AdminDashboardPage />} />
                    <Route path="products" element={<ProductsManagerPage />} />
                    <Route path="categories" element={<CategoriesManagerPage />} />
                    <Route path="industries" element={<IndustriesManagerPage />} />
                    <Route path="services" element={<ServicesManagerPage />} />
                    <Route path="enquiries" element={<EnquiriesManagerPage />} />
                    <Route path="clients" element={<ClientsManagerPage />} />
                    <Route path="testimonials" element={<TestimonialsManagerPage />} />
                    <Route path="blogs" element={<BlogsManagerPage />} />
                    <Route path="careers" element={<CareersManagerPage />} />
                    <Route path="applications" element={<ApplicationsManagerPage />} />
                    <Route path="brochures" element={<BrochuresManagerPage />} />
                    <Route path="gallery" element={<GalleryManagerPage />} />
                    <Route path="faqs" element={<FaqsManagerPage />} />
                    <Route path="settings" element={<WebsiteSettingsPage />} />
                    <Route path="profile" element={<AdminProfilePage />} />
                  </Route>
                </Route>

                {/* Public Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/design-system" element={<DesignSystemPreviewPage />} />

                  {/* Dynamic Product Catalogue & Product Details */}
                  <Route path="/products" element={<ProductsCataloguePage />} />
                  <Route path="/products/:categorySlug" element={<ProductsCataloguePage />} />
                  <Route path="/products/:categorySlug/:productSlug" element={<ProductDetailPage />} />

                  {/* Legacy /equipments routes supported cleanly */}
                  <Route path="/equipments" element={<ProductsCataloguePage />} />
                  <Route path="/equipments/:categorySlug/:productSlug" element={<ProductDetailPage />} />
                  <Route path="/equipments/:slug" element={<ProductDetailPage />} />

                  {/* Industries */}
                  <Route path="/industries" element={<IndustriesIndexPage />} />
                  <Route path="/industry/:slug" element={<IndustryDetailPage />} />

                  {/* Services */}
                  <Route path="/services" element={<ServicesPage />} />
                  <Route path="/services/:slug" element={<ServiceDetailPage />} />
                  <Route
                    path="/service-and-repair-work"
                    element={<PlaceholderPage title="Service & Repair Work Request" category="Services" />}
                  />

                  <Route path="/our-story" element={<PlaceholderPage title="Our Story" category="Company" />} />
                  <Route path="/clients" element={<PlaceholderPage title="Our Clients" category="Company" />} />
                  <Route path="/compare" element={<ProductComparePage />} />
                  <Route path="/product-finder" element={<ProductFinderPage />} />
                  <Route path="/resources" element={<ResourceCentrePage />} />
                  <Route path="/gallery" element={<GalleryPage />} />
                  <Route path="/careers" element={<CareersPage />} />
                  <Route path="/careers/:id" element={<CareerDetailPage />} />
                  <Route path="/blogs" element={<BlogsPage />} />
                  <Route path="/blogs/:slug" element={<BlogDetailPage />} />
                  <Route path="/faqs" element={<ResourceCentrePage />} />
                  <Route path="/download-brochure" element={<DownloadBrochurePage />} />
                  <Route path="/contact-us" element={<ContactUsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Routes>
            </Suspense>
          </BrowserRouter>
        </AuthProvider>
      </ModalProvider>
    </ToastProvider>
  );
}
