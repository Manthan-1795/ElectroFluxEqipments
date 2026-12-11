import { Op, fn, col } from 'sequelize';
import {
  ProductCategory,
  Product,
  ProductImage,
  Brochure,
  ProductSpecification,
} from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getAllCategories = asyncHandler(async (_req, res) => {
  const categories = await ProductCategory.findAll({
    where: { is_active: true },
    attributes: {
      include: [[fn('COUNT', col('products.id')), 'productCount']],
    },
    include: [
      {
        model: Product,
        as: 'products',
        attributes: [],
        where: { is_active: true },
        required: false,
      },
    ],
    group: ['ProductCategory.id'],
    order: [['display_order', 'ASC']],
  });

  return sendSuccess(res, {
    message: 'Product categories fetched successfully',
    data: categories,
  });
});

export const getProducts = asyncHandler(async (req, res) => {
  const { search = '', category = '', page = 1, limit = 9 } = req.query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 9));
  const offset = (pageNum - 1) * limitNum;

  const where = { is_active: true };
  if (search.trim()) {
    const term = `%${search.trim()}%`;
    where[Op.or] = [
      { name: { [Op.like]: term } },
      { short_description: { [Op.like]: term } },
      { introduction: { [Op.like]: term } },
    ];
  }

  const categoryWhere = { is_active: true };
  if (category.trim() && category !== 'all') {
    categoryWhere.slug = category.trim();
  }

  const { count, rows } = await Product.findAndCountAll({
    where,
    include: [
      {
        model: ProductCategory,
        as: 'category',
        attributes: ['id', 'name', 'slug'],
        where: categoryWhere,
        required: Boolean(category.trim() && category !== 'all'),
      },
      {
        model: ProductImage,
        as: 'images',
        attributes: ['id', 'image_url', 'alt_text', 'is_primary'],
        required: false,
      },
    ],
    distinct: true,
    order: [
      ['display_order', 'ASC'],
      ['id', 'ASC'],
    ],
    limit: limitNum,
    offset,
  });

  return sendSuccess(res, {
    message: 'Products fetched successfully',
    data: rows,
    meta: {
      page: pageNum,
      limit: limitNum,
      total: count,
      totalPages: Math.max(1, Math.ceil(count / limitNum)),
    },
  });
});

export const getProductBySlug = asyncHandler(async (req, res) => {
  const { slug } = req.params;

  const product = await Product.findOne({
    where: { slug, is_active: true },
    include: [
      { model: ProductCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: ProductImage, as: 'images', order: [['display_order', 'ASC']] },
      { model: Brochure, as: 'brochures', where: { is_active: true }, required: false },
      {
        model: ProductSpecification,
        as: 'specifications',
        order: [['display_order', 'ASC']],
        required: false,
      },
    ],
  });

  if (!product) {
    throw new AppError(`Product not found: ${slug}`, 404);
  }

  const relatedProducts = await Product.findAll({
    where: {
      category_id: product.category_id,
      id: { [Op.ne]: product.id },
      is_active: true,
    },
    include: [{ model: ProductCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
    order: [['display_order', 'ASC']],
    limit: 3,
  });

  return sendSuccess(res, {
    message: 'Product details fetched successfully',
    data: {
      product,
      relatedProducts,
    },
  });
});

export const getRelatedProducts = asyncHandler(async (req, res) => {
  const { slug } = req.params;
  const product = await Product.findOne({ where: { slug, is_active: true } });
  if (!product) {
    throw new AppError(`Product not found: ${slug}`, 404);
  }

  const related = await Product.findAll({
    where: {
      category_id: product.category_id,
      id: { [Op.ne]: product.id },
      is_active: true,
    },
    include: [{ model: ProductCategory, as: 'category', attributes: ['id', 'name', 'slug'] }],
    order: [['display_order', 'ASC']],
    limit: 4,
  });

  return sendSuccess(res, {
    message: 'Related products fetched successfully',
    data: related,
  });
});

export const getProductBrochures = asyncHandler(async (req, res) => {
  const { productSlug } = req.query;
  const include = [
    {
      model: Product,
      as: 'product',
      attributes: ['id', 'name', 'slug'],
      ...(productSlug ? { where: { slug: productSlug } } : {}),
      required: Boolean(productSlug),
    },
  ];

  const brochures = await Brochure.findAll({
    where: { is_active: true },
    include,
    order: [['id', 'ASC']],
  });

  return sendSuccess(res, {
    message: 'Brochures fetched successfully',
    data: brochures,
  });
});
