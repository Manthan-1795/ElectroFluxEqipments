import axiosClient from './axiosClient';

// Auth
export const adminLogin = (payload) => axiosClient.post('/auth/login', payload);
export const adminGetMe = () => axiosClient.get('/auth/me');
export const adminChangePassword = (payload) => axiosClient.put('/auth/change-password', payload);

// Dashboard & Upload
export const fetchAdminStats = () => axiosClient.get('/admin/stats');
export const fetchAdminAnalytics = () => axiosClient.get('/admin/analytics');
export const uploadAdminMedia = (file, folder = 'electroflux/uploads') => {
  const fd = new FormData();
  fd.append('file', file);
  fd.append('folder', folder);
  return axiosClient.post('/admin/upload', fd, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
};

// Products & Categories
export const fetchAdminProducts = () => axiosClient.get('/admin/products');
export const createAdminProduct = (data) => axiosClient.post('/products', data);
export const updateAdminProduct = (id, data) => axiosClient.put(`/products/${id}`, data);
export const deleteAdminProduct = (id) => axiosClient.delete(`/products/${id}`);

export const fetchAdminCategories = () => axiosClient.get('/admin/categories');
export const createAdminCategory = (data) => axiosClient.post('/categories', data);
export const updateAdminCategory = (id, data) => axiosClient.put(`/categories/${id}`, data);
export const deleteAdminCategory = (id) => axiosClient.delete(`/categories/${id}`);

// Industries & Services
export const fetchAdminIndustries = () => axiosClient.get('/admin/industries');
export const createAdminIndustry = (data) => axiosClient.post('/industries', data);
export const updateAdminIndustry = (id, data) => axiosClient.put(`/industries/${id}`, data);
export const deleteAdminIndustry = (id) => axiosClient.delete(`/industries/${id}`);
export const assignAdminIndustryProducts = (id, productIds) =>
  axiosClient.post(`/industries/${id}/products`, { product_ids: productIds });

export const fetchAdminServices = () => axiosClient.get('/admin/services');
export const createAdminService = (data) => axiosClient.post('/services', data);
export const updateAdminService = (id, data) => axiosClient.put(`/services/${id}`, data);
export const deleteAdminService = (id) => axiosClient.delete(`/services/${id}`);

// Enquiries
export const fetchAdminEnquiries = (params) => axiosClient.get('/enquiries', { params });
export const fetchAdminEnquiryById = (id) => axiosClient.get(`/enquiries/${id}`);
export const updateAdminEnquiry = (id, data) => axiosClient.patch(`/enquiries/${id}`, data);
export const deleteAdminEnquiry = (id) => axiosClient.delete(`/enquiries/${id}`);
export const exportEnquiriesCsvUrl = (params = {}) => {
  const qs = new URLSearchParams(params).toString();
  const base = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';
  return `${base}/enquiries/export/csv${qs ? `?${qs}` : ''}`;
};

// Content Modules
export const fetchAdminClients = () => axiosClient.get('/admin/clients');
export const createAdminClient = (data) => axiosClient.post('/clients', data);
export const updateAdminClient = (id, data) => axiosClient.put(`/clients/${id}`, data);
export const deleteAdminClient = (id) => axiosClient.delete(`/clients/${id}`);

export const fetchAdminTestimonials = () => axiosClient.get('/admin/testimonials');
export const createAdminTestimonial = (data) => axiosClient.post('/testimonials', data);
export const updateAdminTestimonial = (id, data) => axiosClient.put(`/testimonials/${id}`, data);
export const deleteAdminTestimonial = (id) => axiosClient.delete(`/testimonials/${id}`);

export const fetchAdminBlogs = () => axiosClient.get('/admin/blogs');
export const createAdminBlog = (data) => axiosClient.post('/blogs', data);
export const updateAdminBlog = (id, data) => axiosClient.put(`/blogs/${id}`, data);
export const deleteAdminBlog = (id) => axiosClient.delete(`/blogs/${id}`);

export const fetchAdminCareers = () => axiosClient.get('/admin/careers');
export const createAdminCareer = (data) => axiosClient.post('/careers', data);
export const updateAdminCareer = (id, data) => axiosClient.put(`/careers/${id}`, data);
export const deleteAdminCareer = (id) => axiosClient.delete(`/careers/${id}`);

export const fetchAdminApplications = () => axiosClient.get('/careers/applications');
export const updateAdminApplicationStatus = (id, status) =>
  axiosClient.patch(`/admin/applications/${id}`, { status });

export const fetchAdminBrochures = () => axiosClient.get('/admin/brochures');
export const createAdminBrochure = (data) => axiosClient.post('/brochures', data);
export const updateAdminBrochure = (id, data) => axiosClient.put(`/brochures/${id}`, data);
export const deleteAdminBrochure = (id) => axiosClient.delete(`/brochures/${id}`);

export const fetchAdminGallery = () => axiosClient.get('/admin/gallery');
export const createAdminGalleryImage = (data) => axiosClient.post('/gallery', data);
export const deleteAdminGalleryImage = (id) => axiosClient.delete(`/gallery/${id}`);

export const fetchAdminFaqs = () => axiosClient.get('/admin/faqs');
export const createAdminFaq = (data) => axiosClient.post('/faqs', data);
export const updateAdminFaq = (id, data) => axiosClient.put(`/faqs/${id}`, data);
export const deleteAdminFaq = (id) => axiosClient.delete(`/faqs/${id}`);

export const fetchAdminSettings = () => axiosClient.get('/settings');
export const updateAdminSettings = (data) => axiosClient.put('/settings', data);
export const fetchAdminUsers = () => axiosClient.get('/admin/users');
