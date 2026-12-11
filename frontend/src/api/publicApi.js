import axiosClient from './axiosClient';

export const fetchHomeData = () => axiosClient.get('/public/home');

export const fetchCategories = () => axiosClient.get('/public/categories');

export const fetchProducts = (params = {}) => axiosClient.get('/public/products', { params });

export const fetchProductBySlug = (slug) => axiosClient.get(`/public/products/${slug}`);

export const fetchRelatedProducts = (slug) => axiosClient.get(`/public/products/${slug}/related`);

export const fetchProductBrochures = (productSlug) =>
  axiosClient.get('/public/brochures', { params: productSlug ? { productSlug } : {} });

export const fetchIndustries = () => axiosClient.get('/public/industries');

export const fetchIndustryBySlug = (slug) => axiosClient.get(`/public/industries/${slug}`);

export const fetchServices = () => axiosClient.get('/public/services');

export const fetchServiceBySlug = (slug) => axiosClient.get(`/public/services/${slug}`);

export const submitEnquiry = (payload) => {
  if (payload instanceof FormData) {
    return axiosClient.post('/enquiries', payload, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  }
  return axiosClient.post('/enquiries', payload);
};

export const submitBrochureLead = (payload) => axiosClient.post('/brochures/download', payload);

// Advanced Features Public APIs
export const fetchProductsCompare = (slugs) =>
  axiosClient.get('/products/compare', { params: { slugs: slugs.join(',') } });

export const runProductFinder = (payload) => axiosClient.post('/product-finder', payload);

export const trackProductPageView = (slug) => {
  const dnt = typeof navigator !== 'undefined' && navigator.doNotTrack === '1';
  return axiosClient.post(`/products/${slug}/view`, { doNotTrack: dnt });
};

export const fetchPublicBrochures = (params = {}) => axiosClient.get('/brochures', { params });
export const fetchPublicFaqs = () => axiosClient.get('/faqs');
export const fetchPublicClients = () => axiosClient.get('/clients');
export const fetchPublicTestimonials = () => axiosClient.get('/testimonials');
export const fetchPublicGallery = (category) =>
  axiosClient.get('/gallery', { params: category ? { category } : {} });

export const fetchPublicBlogs = (params = {}) => axiosClient.get('/blogs', { params });
export const fetchPublicBlogBySlug = (slug) => axiosClient.get(`/blogs/${slug}`);

export const fetchPublicCareers = () => axiosClient.get('/careers');
export const fetchPublicCareerById = (id) => axiosClient.get(`/careers/${id}`);
export const submitJobApplication = (formData) =>
  axiosClient.post('/careers/apply', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
