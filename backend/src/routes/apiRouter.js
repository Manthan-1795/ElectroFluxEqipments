import { Router } from 'express';
import { authenticateAdmin } from '../middlewares/authMiddleware.js';
import { authorizeRoles } from '../middlewares/roleMiddleware.js';
import { apiLimiter, authLimiter, submissionLimiter } from '../middlewares/rateLimitMiddleware.js';
import { uploadImages, uploadResume, uploadAttachment } from '../middlewares/uploadMiddleware.js';
import { validateRequest } from '../middlewares/validateMiddleware.js';
import {
  loginValidator,
  changePasswordValidator,
  enquiryValidator,
  jobApplicationValidator,
  adminCreateValidator,
  nonNegativeOrderValidator,
} from '../validators/requestValidators.js';

import healthRoutes from './healthRoutes.js';
import publicRoutes from './publicRoutes.js';
import submissionRoutes from './submissionRoutes.js';

import { loginAdmin, getMe, changePassword } from '../controllers/authController.js';
import {
  getAllCategories,
  getProducts,
  getProductBySlug,
  getRelatedProducts,
} from '../controllers/productController.js';
import {
  getAllIndustries,
  getIndustryBySlug,
  getAllServices,
  getServiceBySlug,
} from '../controllers/industryServiceController.js';
import {
  getAdminCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImage,
  addProductBrochure,
  addProductSpec,
  getAdminIndustries,
  createIndustry,
  updateIndustry,
  deleteIndustry,
  assignIndustryProduct,
  getAdminServices,
  createService,
  updateService,
  deleteService,
} from '../controllers/adminCatalogueController.js';
import {
  createEnquiry,
  createServiceRepairEnquiry,
  getAdminEnquiries,
  exportEnquiriesCsv,
  getEnquiryById,
  updateEnquiryAndAddNote,
  deleteEnquiry,
} from '../controllers/enquiryController.js';
import {
  getClients,
  createClient,
  updateClient,
  deleteClient,
  getTestimonials,
  createTestimonial,
  updateTestimonial,
  deleteTestimonial,
  getBlogs,
  getBlogBySlug,
  createBlog,
  updateBlog,
  deleteBlog,
  getCareers,
  getCareerById,
  createCareer,
  updateCareer,
  deleteCareer,
  applyForJob,
  getJobApplications,
  getBrochures,
  requestBrochureDownload,
  createBrochure,
  updateBrochure,
  deleteBrochure,
  getFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
  getGallery,
  createGalleryImage,
  deleteGalleryImage,
  getSettings,
  updateSettings,
} from '../controllers/contentController.js';
import {
  compareProducts,
  recommendProducts,
  trackProductView,
  getAdminAnalytics,
} from '../controllers/advancedFeaturesController.js';
import {
  getDashboardStats,
  listAdmins,
  createAdmin,
  updateAdmin,
  uploadMedia,
  getAdminResourceList,
  updateJobApplicationStatus,
  Client,
  Testimonial,
  Blog,
  Career,
  Brochure,
  Faq,
  GalleryImage,
} from '../controllers/adminController.js';

const router = Router();
router.use(apiLimiter);

// Health & existing frontend-compatible /public and /submissions prefixes
router.use('/health', healthRoutes);
router.use('/public', publicRoutes);
router.use('/submissions', submissionLimiter, submissionRoutes);

// 1. /api/v1/auth
router.post('/auth/login', authLimiter, loginValidator, validateRequest, loginAdmin);
router.get('/auth/me', authenticateAdmin, getMe);
router.put('/auth/change-password', authenticateAdmin, changePasswordValidator, validateRequest, changePassword);

// 2. /api/v1/categories
router.get('/categories', getAllCategories);
router.post('/categories', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, createCategory);
router.put('/categories/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, updateCategory);
router.delete('/categories/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteCategory);

// 3. /api/v1/products & advanced product tools
router.get('/products/compare', compareProducts);
router.post('/product-finder', recommendProducts);
router.post('/products/:slug/view', trackProductView);
router.get('/products', getProducts);
router.get('/products/:slug', getProductBySlug);
router.get('/products/:slug/related', getRelatedProducts);
router.post('/products', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, createProduct);
router.put('/products/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, updateProduct);
router.delete('/products/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteProduct);
router.post('/products/:id/images', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), addProductImage);
router.post('/products/:id/brochures', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), addProductBrochure);
router.post('/products/:id/specs', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), addProductSpec);

// 4. /api/v1/industries
router.get('/industries', getAllIndustries);
router.get('/industries/:slug', getIndustryBySlug);
router.post('/industries', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, createIndustry);
router.put('/industries/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, updateIndustry);
router.delete('/industries/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteIndustry);
router.post('/industries/:id/products', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), assignIndustryProduct);

// 5. /api/v1/services
router.get('/services', getAllServices);
router.get('/services/:slug', getServiceBySlug);
router.post('/services', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, createService);
router.put('/services/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, updateService);
router.delete('/services/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteService);

// 6. /api/v1/enquiries
router.post('/enquiries', submissionLimiter, uploadAttachment.single('attachment'), enquiryValidator, validateRequest, createEnquiry);
router.post(
  '/enquiries/service-repair',
  submissionLimiter,
  uploadImages.array('images', 3),
  enquiryValidator,
  validateRequest,
  createServiceRepairEnquiry
);
router.get('/enquiries/export/csv', authenticateAdmin, authorizeRoles('super_admin', 'sales_engineer'), exportEnquiriesCsv);
router.get('/enquiries', authenticateAdmin, authorizeRoles('super_admin', 'sales_engineer'), getAdminEnquiries);
router.get('/enquiries/:id', authenticateAdmin, authorizeRoles('super_admin', 'sales_engineer'), getEnquiryById);
router.patch('/enquiries/:id', authenticateAdmin, authorizeRoles('super_admin', 'sales_engineer'), updateEnquiryAndAddNote);
router.delete('/enquiries/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteEnquiry);

// 7. /api/v1/clients
router.get('/clients', getClients);
router.post('/clients', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, createClient);
router.put('/clients/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, updateClient);
router.delete('/clients/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteClient);

// 8. /api/v1/testimonials
router.get('/testimonials', getTestimonials);
router.post('/testimonials', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), createTestimonial);
router.put('/testimonials/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), updateTestimonial);
router.delete('/testimonials/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteTestimonial);

// 9. /api/v1/blogs
router.get('/blogs', getBlogs);
router.get('/blogs/:slug', getBlogBySlug);
router.post('/blogs', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), createBlog);
router.put('/blogs/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), updateBlog);
router.delete('/blogs/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteBlog);

// 10. /api/v1/careers
router.get('/careers', getCareers);
router.get('/careers/applications', authenticateAdmin, authorizeRoles('super_admin', 'sales_engineer', 'content_editor'), getJobApplications);
router.get('/careers/:id', getCareerById);
router.post('/careers', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), createCareer);
router.put('/careers/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), updateCareer);
router.delete('/careers/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteCareer);
router.post(
  '/careers/apply',
  submissionLimiter,
  uploadResume.single('resume'),
  jobApplicationValidator,
  validateRequest,
  applyForJob
);

// 11. /api/v1/brochures
router.get('/brochures', getBrochures);
router.post('/brochures/download', submissionLimiter, enquiryValidator, validateRequest, requestBrochureDownload);
router.post('/brochures', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), createBrochure);
router.put('/brochures/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), updateBrochure);
router.delete('/brochures/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteBrochure);

// 12. /api/v1/faqs
router.get('/faqs', getFaqs);
router.post('/faqs', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, createFaq);
router.put('/faqs/:id', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, updateFaq);
router.delete('/faqs/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteFaq);

// 13. /api/v1/gallery
router.get('/gallery', getGallery);
router.post('/gallery', authenticateAdmin, authorizeRoles('super_admin', 'content_editor'), nonNegativeOrderValidator, validateRequest, createGalleryImage);
router.delete('/gallery/:id', authenticateAdmin, authorizeRoles('super_admin'), deleteGalleryImage);

// 14. /api/v1/settings
router.get('/settings', getSettings);
router.put('/settings', authenticateAdmin, authorizeRoles('super_admin'), updateSettings);

// 15. /api/v1/admin
router.get('/admin/stats', authenticateAdmin, getDashboardStats);
router.get('/admin/analytics', authenticateAdmin, getAdminAnalytics);
router.get('/admin/products', authenticateAdmin, getAdminProducts);
router.get('/admin/categories', authenticateAdmin, getAdminCategories);
router.get('/admin/industries', authenticateAdmin, getAdminIndustries);
router.get('/admin/services', authenticateAdmin, getAdminServices);
router.get('/admin/clients', authenticateAdmin, getAdminResourceList(Client, [['display_order', 'ASC']]));
router.get('/admin/testimonials', authenticateAdmin, getAdminResourceList(Testimonial, [['id', 'DESC']]));
router.get('/admin/blogs', authenticateAdmin, getAdminResourceList(Blog, [['id', 'DESC']]));
router.get('/admin/careers', authenticateAdmin, getAdminResourceList(Career, [['id', 'DESC']]));
router.get('/admin/brochures', authenticateAdmin, getAdminResourceList(Brochure, [['id', 'DESC']]));
router.get('/admin/faqs', authenticateAdmin, getAdminResourceList(Faq, [['display_order', 'ASC']]));
router.get('/admin/gallery', authenticateAdmin, getAdminResourceList(GalleryImage, [['display_order', 'ASC']]));
router.patch('/admin/applications/:id', authenticateAdmin, authorizeRoles('super_admin', 'sales_engineer', 'content_editor'), updateJobApplicationStatus);
router.get('/admin/users', authenticateAdmin, authorizeRoles('super_admin'), listAdmins);
router.post('/admin/users', authenticateAdmin, authorizeRoles('super_admin'), adminCreateValidator, validateRequest, createAdmin);
router.put('/admin/users/:id', authenticateAdmin, authorizeRoles('super_admin'), updateAdmin);
router.post(
  '/admin/upload',
  authenticateAdmin,
  authorizeRoles('super_admin', 'content_editor'),
  uploadAttachment.single('file'),
  uploadMedia
);

export default router;
