import { fn, col } from 'sequelize';
import {
  Admin,
  Product,
  ProductCategory,
  Industry,
  Service,
  Enquiry,
  Client,
  Testimonial,
  Blog,
  Career,
  JobApplication,
  Brochure,
  Faq,
  GalleryImage,
} from '../models/index.js';
import { hashPassword } from '../services/authService.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getDashboardStats = asyncHandler(async (_req, res) => {
  const [
    totalProducts,
    activeProducts,
    totalCategories,
    totalEnquiries,
    newEnquiries,
    inProgressEnquiries,
    totalClients,
    publishedBlogs,
    recentEnquiries,
    enquiriesByStatusRaw,
    productsByCategoryRaw,
  ] = await Promise.all([
    Product.count(),
    Product.count({ where: { is_active: true } }),
    ProductCategory.count(),
    Enquiry.count(),
    Enquiry.count({ where: { status: 'new' } }),
    Enquiry.count({ where: { status: 'in_progress' } }),
    Client.count(),
    Blog.count({ where: { status: 'published' } }),
    Enquiry.findAll({
      order: [['created_at', 'DESC']],
      limit: 6,
      attributes: ['id', 'reference_code', 'name', 'company_name', 'product_name', 'enquiry_type', 'status', 'created_at'],
    }),
    Enquiry.findAll({
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status'],
      raw: true,
    }),
    ProductCategory.findAll({
      attributes: ['id', 'name', [fn('COUNT', col('products.id')), 'count']],
      include: [{ model: Product, as: 'products', attributes: [], required: false }],
      group: ['ProductCategory.id'],
      order: [['display_order', 'ASC']],
      raw: true,
    }),
  ]);

  return sendSuccess(res, {
    message: 'Dashboard statistics fetched',
    data: {
      totalProducts,
      activeProducts,
      totalCategories,
      totalEnquiries,
      newEnquiries,
      inProgressEnquiries,
      totalClients,
      publishedBlogs,
      recentEnquiries,
      enquiriesByStatus: enquiriesByStatusRaw.map((r) => ({ status: r.status, count: Number(r.count) })),
      productsByCategory: productsByCategoryRaw.map((r) => ({ name: r.name, count: Number(r.count) })),
    },
  });
});

export const listAdmins = asyncHandler(async (_req, res) => {
  const admins = await Admin.findAll({ order: [['id', 'ASC']] });
  return sendSuccess(res, { message: 'Admins fetched', data: admins });
});

export const createAdmin = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  const password_hash = await hashPassword(password);
  const admin = await Admin.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    password_hash,
    role: role || 'content_editor',
  });
  return sendSuccess(res, {
    statusCode: 201,
    message: 'Admin user created',
    data: { id: admin.id, name: admin.name, email: admin.email, role: admin.role },
  });
});

export const updateAdmin = asyncHandler(async (req, res) => {
  const admin = await Admin.findByPk(req.params.id);
  if (!admin) throw new AppError('Admin not found', 404);
  const { name, role, is_active } = req.body;
  await admin.update({
    ...(name !== undefined ? { name } : {}),
    ...(role !== undefined ? { role } : {}),
    ...(is_active !== undefined ? { is_active } : {}),
  });
  return sendSuccess(res, { message: 'Admin updated', data: admin });
});

export const uploadMedia = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError('No file provided', 400);
  const folder = req.body.folder || 'electroflux/uploads';
  const uploaded = await uploadBufferToCloudinary(req.file.buffer, { folder });
  return sendSuccess(res, { statusCode: 201, message: 'File uploaded', data: uploaded });
});

export const getAdminResourceList = (Model, order = [['id', 'DESC']], include = []) =>
  asyncHandler(async (_req, res) => {
    const rows = await Model.findAll({ include, order });
    return sendSuccess(res, { message: 'Records fetched', data: rows });
  });

export const updateJobApplicationStatus = asyncHandler(async (req, res) => {
  const app = await JobApplication.findByPk(req.params.id);
  if (!app) throw new AppError('Application not found', 404);
  await app.update({ status: req.body.status });
  return sendSuccess(res, { message: 'Application status updated', data: app });
});

export {
  Industry,
  Service,
  Client,
  Testimonial,
  Blog,
  Career,
  JobApplication,
  Brochure,
  Faq,
  GalleryImage,
};
