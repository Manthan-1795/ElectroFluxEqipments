import {
  sequelize,
  ProductCategory,
  Product,
  ProductImage,
  Brochure,
  ProductSpecification,
  Industry,
  IndustryProduct,
  Service,
} from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAdminCategories = asyncHandler(async (_req, res) => {
  const rows = await ProductCategory.findAll({ order: [['display_order', 'ASC'], ['id', 'ASC']] });
  return sendSuccess(res, { message: 'Categories fetched', data: rows });
});

export const createCategory = asyncHandler(async (req, res) => {
  const category = await ProductCategory.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Category created', data: category });
});

export const updateCategory = asyncHandler(async (req, res) => {
  const category = await ProductCategory.findByPk(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  await category.update(req.body);
  return sendSuccess(res, { message: 'Category updated', data: category });
});

export const deleteCategory = asyncHandler(async (req, res) => {
  const category = await ProductCategory.findByPk(req.params.id);
  if (!category) throw new AppError('Category not found', 404);
  await category.destroy();
  return sendSuccess(res, { message: 'Category deleted' });
});

export const getAdminProducts = asyncHandler(async (_req, res) => {
  const rows = await Product.findAll({
    include: [
      { model: ProductCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: ProductImage, as: 'images', order: [['display_order', 'ASC']] },
      { model: ProductSpecification, as: 'specifications', order: [['display_order', 'ASC']] },
      { model: Brochure, as: 'brochures' },
      { model: Industry, as: 'industries', attributes: ['id', 'name', 'slug'], through: { attributes: [] } },
    ],
    order: [['display_order', 'ASC'], ['id', 'DESC']],
  });
  return sendSuccess(res, { message: 'Products fetched', data: rows });
});

export const createProduct = asyncHandler(async (req, res) => {
  const { images = [], specifications = [], brochure, industry_ids = [], ...productFields } = req.body;

  const created = await sequelize.transaction(async (t) => {
    const product = await Product.create(productFields, { transaction: t });

    if (Array.isArray(images) && images.length > 0) {
      await ProductImage.bulkCreate(
        images.map((img, idx) => ({
          ...img,
          product_id: product.id,
          display_order: img.display_order ?? idx + 1,
        })),
        { transaction: t }
      );
    }

    if (Array.isArray(specifications) && specifications.length > 0) {
      await ProductSpecification.bulkCreate(
        specifications.map((spec, idx) => ({
          ...spec,
          product_id: product.id,
          display_order: spec.display_order ?? idx + 1,
        })),
        { transaction: t }
      );
    }

    if (brochure && brochure.file_url) {
      await Brochure.create(
        {
          product_id: product.id,
          title: brochure.title || `${product.name} Brochure`,
          file_url: brochure.file_url,
        },
        { transaction: t }
      );
    }

    if (Array.isArray(industry_ids) && industry_ids.length > 0) {
      await IndustryProduct.bulkCreate(
        industry_ids.map((iid, idx) => ({
          industry_id: iid,
          product_id: product.id,
          display_order: idx + 1,
        })),
        { transaction: t }
      );
    }

    return product;
  });

  return sendSuccess(res, { statusCode: 201, message: 'Product created', data: created });
});

export const updateProduct = asyncHandler(async (req, res) => {
  const { images, specifications, brochure, industry_ids, ...productFields } = req.body;

  const updated = await sequelize.transaction(async (t) => {
    const product = await Product.findByPk(req.params.id, { transaction: t });
    if (!product) throw new AppError('Product not found', 404);

    await product.update(productFields, { transaction: t });

    if (Array.isArray(images)) {
      await ProductImage.destroy({ where: { product_id: product.id }, transaction: t });
      if (images.length > 0) {
        await ProductImage.bulkCreate(
          images.map((img, idx) => ({
            ...img,
            product_id: product.id,
            display_order: img.display_order ?? idx + 1,
          })),
          { transaction: t }
        );
      }
    }

    if (Array.isArray(specifications)) {
      await ProductSpecification.destroy({ where: { product_id: product.id }, transaction: t });
      if (specifications.length > 0) {
        await ProductSpecification.bulkCreate(
          specifications.map((spec, idx) => ({
            ...spec,
            product_id: product.id,
            display_order: spec.display_order ?? idx + 1,
          })),
          { transaction: t }
        );
      }
    }

    if (Array.isArray(industry_ids)) {
      await IndustryProduct.destroy({ where: { product_id: product.id }, transaction: t });
      if (industry_ids.length > 0) {
        await IndustryProduct.bulkCreate(
          industry_ids.map((iid, idx) => ({
            industry_id: iid,
            product_id: product.id,
            display_order: idx + 1,
          })),
          { transaction: t }
        );
      }
    }

    if (brochure && brochure.file_url) {
      await Brochure.destroy({ where: { product_id: product.id }, transaction: t });
      await Brochure.create(
        {
          product_id: product.id,
          title: brochure.title || `${product.name} Brochure`,
          file_url: brochure.file_url,
        },
        { transaction: t }
      );
    }

    return product;
  });

  return sendSuccess(res, { message: 'Product updated', data: updated });
});

export const deleteProduct = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  await product.destroy();
  return sendSuccess(res, { message: 'Product deleted' });
});

export const addProductImage = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  const image = await ProductImage.create({ ...req.body, product_id: product.id });
  return sendSuccess(res, { statusCode: 201, message: 'Product image added', data: image });
});

export const addProductBrochure = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  const brochure = await Brochure.create({ ...req.body, product_id: product.id });
  return sendSuccess(res, { statusCode: 201, message: 'Brochure added', data: brochure });
});

export const addProductSpec = asyncHandler(async (req, res) => {
  const product = await Product.findByPk(req.params.id);
  if (!product) throw new AppError('Product not found', 404);
  const spec = await ProductSpecification.create({ ...req.body, product_id: product.id });
  return sendSuccess(res, { statusCode: 201, message: 'Specification added', data: spec });
});

export const getAdminIndustries = asyncHandler(async (_req, res) => {
  const rows = await Industry.findAll({
    include: [{ model: Product, as: 'recommendedProducts', attributes: ['id', 'name'], through: { attributes: [] } }],
    order: [['display_order', 'ASC']],
  });
  return sendSuccess(res, { message: 'Industries fetched', data: rows });
});

export const createIndustry = asyncHandler(async (req, res) => {
  const industry = await Industry.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Industry created', data: industry });
});

export const updateIndustry = asyncHandler(async (req, res) => {
  const industry = await Industry.findByPk(req.params.id);
  if (!industry) throw new AppError('Industry not found', 404);
  await industry.update(req.body);
  return sendSuccess(res, { message: 'Industry updated', data: industry });
});

export const deleteIndustry = asyncHandler(async (req, res) => {
  const industry = await Industry.findByPk(req.params.id);
  if (!industry) throw new AppError('Industry not found', 404);
  await industry.destroy();
  return sendSuccess(res, { message: 'Industry deleted' });
});

export const assignIndustryProduct = asyncHandler(async (req, res) => {
  const { product_ids, product_id, display_order = 0 } = req.body;
  const industryId = req.params.id;

  const result = await sequelize.transaction(async (t) => {
    if (Array.isArray(product_ids)) {
      await IndustryProduct.destroy({ where: { industry_id: industryId }, transaction: t });
      const rows = product_ids.map((pid, idx) => ({
        industry_id: industryId,
        product_id: pid,
        display_order: idx + 1,
      }));
      return IndustryProduct.bulkCreate(rows, { transaction: t });
    }
    return IndustryProduct.upsert(
      { industry_id: industryId, product_id, display_order },
      { transaction: t }
    );
  });

  return sendSuccess(res, { statusCode: 201, message: 'Industry products updated', data: result });
});

export const getAdminServices = asyncHandler(async (_req, res) => {
  const rows = await Service.findAll({ order: [['display_order', 'ASC']] });
  return sendSuccess(res, { message: 'Services fetched', data: rows });
});

export const createService = asyncHandler(async (req, res) => {
  const service = await Service.create(req.body);
  return sendSuccess(res, { statusCode: 201, message: 'Service created', data: service });
});

export const updateService = asyncHandler(async (req, res) => {
  const service = await Service.findByPk(req.params.id);
  if (!service) throw new AppError('Service not found', 404);
  await service.update(req.body);
  return sendSuccess(res, { message: 'Service updated', data: service });
});

export const deleteService = asyncHandler(async (req, res) => {
  const service = await Service.findByPk(req.params.id);
  if (!service) throw new AppError('Service not found', 404);
  await service.destroy();
  return sendSuccess(res, { message: 'Service deleted' });
});
