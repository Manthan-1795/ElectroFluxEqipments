import {
  Industry,
  Product,
  ProductCategory,
  Service,
} from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAllIndustries = asyncHandler(async (_req, res) => {
  const industries = await Industry.findAll({
    where: { is_active: true },
    order: [['display_order', 'ASC']],
  });

  return sendSuccess(res, {
    message: 'Industries fetched successfully',
    data: industries,
  });
});

export const getIndustryBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const industry = await Industry.findOne({
    where: { slug, is_active: true },
    include: [
      {
        model: Product,
        as: 'recommendedProducts',
        where: { is_active: true },
        required: false,
        include: [{ model: ProductCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
        through: { attributes: ['display_order'] },
      },
    ],
  });

  if (!industry) {
    throw new AppError(`Industry not found: ${slug}`, 404);
  }

  return sendSuccess(res, {
    message: 'Industry details fetched successfully',
    data: industry,
  });
});

export const getAllServices = asyncHandler(async (_req, res) => {
  const services = await Service.findAll({
    where: { is_active: true },
    order: [['display_order', 'ASC']],
  });

  return sendSuccess(res, {
    message: 'Services fetched successfully',
    data: services,
  });
});

export const getServiceBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const service = await Service.findOne({
    where: { slug, is_active: true },
  });

  if (!service) {
    throw new AppError(`Service not found: ${slug}`, 404);
  }

  return sendSuccess(res, {
    message: 'Service details fetched successfully',
    data: service,
  });
});
