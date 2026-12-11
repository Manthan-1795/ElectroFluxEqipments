import { Op } from 'sequelize';
import {
  Client,
  Testimonial,
  Blog,
  Career,
  JobApplication,
  Brochure,
  Faq,
  GalleryImage,
  WebsiteSetting,
  Enquiry,
} from '../models/index.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';
import { sendNotificationEmail } from '../services/emailService.js';
import { generateEnquiryRef } from '../utils/referenceCode.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

// Clients
export const getClients = asyncHandler(async (req, res) => {
  const where = { is_active: true };
  if (req.query.home === 'true') where.show_on_home = true;
  const rows = await Client.findAll({ where, order: [['display_order', 'ASC']] });
  return sendSuccess(res, { message: 'Clients fetched', data: rows });
});

export const createClient = asyncHandler(async (req, res) => {
  const row = await Client.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Client created', data: row });
});

export const updateClient = asyncHandler(async (req, res) => {
  const row = await Client.findByPk(req.params.id);
  if (!row) throw new AppError('Client not found', 404);
  await row.update(req.body);
  return sendSuccess(res, { message: 'Client updated', data: row });
});

export const deleteClient = asyncHandler(async (req, res) => {
  const row = await Client.findByPk(req.params.id);
  if (!row) throw new AppError('Client not found', 404);
  await row.destroy();
  return sendSuccess(res, { message: 'Client deleted' });
});

// Testimonials
export const getTestimonials = asyncHandler(async (_req, res) => {
  const rows = await Testimonial.findAll({ where: { is_active: true }, order: [['id', 'ASC']] });
  return sendSuccess(res, { message: 'Testimonials fetched', data: rows });
});

export const createTestimonial = asyncHandler(async (req, res) => {
  const row = await Testimonial.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Testimonial created', data: row });
});

export const updateTestimonial = asyncHandler(async (req, res) => {
  const row = await Testimonial.findByPk(req.params.id);
  if (!row) throw new AppError('Testimonial not found', 404);
  await row.update(req.body);
  return sendSuccess(res, { message: 'Testimonial updated', data: row });
});

export const deleteTestimonial = asyncHandler(async (req, res) => {
  const row = await Testimonial.findByPk(req.params.id);
  if (!row) throw new AppError('Testimonial not found', 404);
  await row.destroy();
  return sendSuccess(res, { message: 'Testimonial deleted' });
});

// Blogs
export const getBlogs = asyncHandler(async (req, res) => {
  const { category, search, page = 1, limit = 12 } = req.query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 12));
  const where = { status: 'published' };
  if (category) where.category = category;
  if (search?.trim()) {
    where[Op.or] = [
      { title: { [Op.like]: `%${search.trim()}%` } },
      { excerpt: { [Op.like]: `%${search.trim()}%` } },
    ];
  }
  const { count, rows } = await Blog.findAndCountAll({
    where,
    order: [['published_at', 'DESC'], ['id', 'DESC']],
    limit: limitNum,
    offset: (pageNum - 1) * limitNum,
  });
  return sendSuccess(res, {
    message: 'Blogs fetched',
    data: rows,
    meta: { page: pageNum, limit: limitNum, total: count, totalPages: Math.max(1, Math.ceil(count / limitNum)) },
  });
});

export const getBlogBySlug = asyncHandler(async (req, res) => {
  const blog = await Blog.findOne({ where: { slug: req.params.slug, status: 'published' } });
  if (!blog) throw new AppError('Blog post not found', 404);
  return sendSuccess(res, { message: 'Blog fetched', data: blog });
});

export const createBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.create({ ...req.body, author_id: req.admin.id });
  return sendSuccess(res, { statusCode: 201, message: 'Blog created', data: blog });
});

export const updateBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findByPk(req.params.id);
  if (!blog) throw new AppError('Blog not found', 404);
  await blog.update(req.body);
  return sendSuccess(res, { message: 'Blog updated', data: blog });
});

export const deleteBlog = asyncHandler(async (req, res) => {
  const blog = await Blog.findByPk(req.params.id);
  if (!blog) throw new AppError('Blog not found', 404);
  await blog.destroy();
  return sendSuccess(res, { message: 'Blog deleted' });
});

// Careers & Job Applications
export const getCareers = asyncHandler(async (_req, res) => {
  const rows = await Career.findAll({ where: { is_active: true }, order: [['id', 'DESC']] });
  return sendSuccess(res, { message: 'Careers fetched', data: rows });
});

export const getCareerById = asyncHandler(async (req, res) => {
  const row = await Career.findOne({ where: { id: req.params.id, is_active: true } });
  if (!row) throw new AppError('Career opening not found', 404);
  return sendSuccess(res, { message: 'Career opening fetched', data: row });
});

export const createCareer = asyncHandler(async (req, res) => {
  const row = await Career.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Career opening created', data: row });
});

export const updateCareer = asyncHandler(async (req, res) => {
  const row = await Career.findByPk(req.params.id);
  if (!row) throw new AppError('Career opening not found', 404);
  await row.update(req.body);
  return sendSuccess(res, { message: 'Career opening updated', data: row });
});

export const deleteCareer = asyncHandler(async (req, res) => {
  const row = await Career.findByPk(req.params.id);
  if (!row) throw new AppError('Career opening not found', 404);
  await row.destroy();
  return sendSuccess(res, { message: 'Career opening deleted' });
});

export const applyForJob = asyncHandler(async (req, res) => {
  const { careerId, name, email, phone, coverLetter } = req.body;
  let resumeUrl = null;
  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'electroflux/resumes',
      resourceType: 'raw',
    });
    resumeUrl = uploaded.url;
  }
  const app = await JobApplication.create({
    career_id: careerId || null,
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    resume_url: resumeUrl,
    cover_letter: coverLetter?.trim() || null,
  });
  return sendSuccess(res, { statusCode: 201, message: 'Application submitted successfully', data: { id: app.id } });
});

export const getJobApplications = asyncHandler(async (_req, res) => {
  const rows = await JobApplication.findAll({
    include: [{ model: Career, as: 'career', attributes: ['id', 'title'] }],
    order: [['created_at', 'DESC']],
  });
  return sendSuccess(res, { message: 'Applications fetched', data: rows });
});

// Brochures
export const getBrochures = asyncHandler(async (req, res) => {
  const where = { is_active: true };
  if (req.query.doc_type) where.doc_type = req.query.doc_type;
  if (req.query.product_id) where.product_id = Number(req.query.product_id);
  const rows = await Brochure.findAll({ where, order: [['id', 'ASC']] });
  return sendSuccess(res, { message: 'Brochures fetched', data: rows });
});

export const requestBrochureDownload = asyncHandler(async (req, res) => {
  const { brochureId, productId, productName, name, companyName, designation, email, phone } = req.body;
  let fileUrl = 'https://electrofluxpvtltd.com/wp-content/uploads/2024/06/Electro-Flux-Product-Catalogue.pdf';
  let resolvedName = productName || 'Full Product Catalogue';

  if (brochureId) {
    const b = await Brochure.findByPk(brochureId);
    if (b) {
      fileUrl = b.file_url;
      resolvedName = b.title;
    }
  } else if (productId) {
    const b = await Brochure.findOne({ where: { product_id: productId, is_active: true } });
    if (b) {
      fileUrl = b.file_url;
      resolvedName = b.title;
    }
  }

  const referenceCode = generateEnquiryRef('EF-BRC');
  const lead = await Enquiry.create({
    reference_code: referenceCode,
    product_id: productId || null,
    enquiry_type: 'brochure_download',
    product_name: resolvedName,
    name: name.trim(),
    company_name: companyName?.trim() || null,
    designation: designation?.trim() || null,
    email: email.trim(),
    phone: phone.trim(),
  });

  await sendNotificationEmail({
    subject: `[${referenceCode}] Brochure Downloaded: ${resolvedName}`,
    html: `<p><strong>Name:</strong> ${lead.name}</p><p><strong>Company:</strong> ${lead.company_name || '-'}</p><p><strong>Email:</strong> ${lead.email}</p><p><strong>Phone:</strong> ${lead.phone}</p><p><strong>Brochure:</strong> ${resolvedName}</p>`,
  }).catch(() => null);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Brochure download ready',
    data: { id: lead.id, referenceCode, brochureUrl: fileUrl },
  });
});

export const createBrochure = asyncHandler(async (req, res) => {
  const row = await Brochure.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Brochure created', data: row });
});

export const updateBrochure = asyncHandler(async (req, res) => {
  const row = await Brochure.findByPk(req.params.id);
  if (!row) throw new AppError('Brochure not found', 404);
  await row.update(req.body);
  return sendSuccess(res, { message: 'Brochure updated', data: row });
});

export const deleteBrochure = asyncHandler(async (req, res) => {
  const row = await Brochure.findByPk(req.params.id);
  if (!row) throw new AppError('Brochure not found', 404);
  await row.destroy();
  return sendSuccess(res, { message: 'Brochure deleted' });
});

// FAQs
export const getFaqs = asyncHandler(async (req, res) => {
  const where = { is_active: true };
  if (req.query.scope) where.scope = req.query.scope;
  const rows = await Faq.findAll({ where, order: [['display_order', 'ASC']] });
  return sendSuccess(res, { message: 'FAQs fetched', data: rows });
});

export const createFaq = asyncHandler(async (req, res) => {
  const row = await Faq.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'FAQ created', data: row });
});

export const updateFaq = asyncHandler(async (req, res) => {
  const row = await Faq.findByPk(req.params.id);
  if (!row) throw new AppError('FAQ not found', 404);
  await row.update(req.body);
  return sendSuccess(res, { message: 'FAQ updated', data: row });
});

export const deleteFaq = asyncHandler(async (req, res) => {
  const row = await Faq.findByPk(req.params.id);
  if (!row) throw new AppError('FAQ not found', 404);
  await row.destroy();
  return sendSuccess(res, { message: 'FAQ deleted' });
});

// Gallery
export const getGallery = asyncHandler(async (req, res) => {
  const where = { is_active: true };
  if (req.query.category) where.category = req.query.category;
  const rows = await GalleryImage.findAll({ where, order: [['display_order', 'ASC']] });
  return sendSuccess(res, { message: 'Gallery images fetched', data: rows });
});

export const createGalleryImage = asyncHandler(async (req, res) => {
  const row = await GalleryImage.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Gallery image added', data: row });
});

export const deleteGalleryImage = asyncHandler(async (req, res) => {
  const row = await GalleryImage.findByPk(req.params.id);
  if (!row) throw new AppError('Gallery image not found', 404);
  await row.destroy();
  return sendSuccess(res, { message: 'Gallery image deleted' });
});

// Website Settings
export const getSettings = asyncHandler(async (_req, res) => {
  const rows = await WebsiteSetting.findAll();
  const map = {};
  for (const r of rows) {
    try {
      map[r.setting_key] = JSON.parse(r.setting_value);
    } catch {
      map[r.setting_key] = r.setting_value;
    }
  }
  return sendSuccess(res, { message: 'Website settings fetched', data: map });
});

export const updateSettings = asyncHandler(async (req, res) => {
  const entries = Object.entries(req.body || {});
  for (const [key, value] of entries) {
    await WebsiteSetting.upsert({
      setting_key: key,
      setting_value: typeof value === 'string' ? value : JSON.stringify(value),
      group_name: 'general',
    });
  }
  return sendSuccess(res, { message: 'Website settings updated' });
});
