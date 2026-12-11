import { Op, fn, col, literal } from 'sequelize';
import {
  Product,
  ProductCategory,
  ProductImage,
  ProductSpecification,
  Industry,
  Enquiry,
} from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

/**
 * FEATURE 1: Product Comparison (up to 3 products, compatible specs only)
 * GET /api/v1/public/products/compare?slugs=slug1,slug2,slug3
 */
export const compareProducts = asyncHandler(async (req, res) => {
  const rawSlugs = String(req.query.slugs || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const uniqueSlugs = [...new Set(rawSlugs)].slice(0, 3);
  if (uniqueSlugs.length < 2) {
    throw new AppError('Please select at least 2 products (up to 3) to compare.', 400);
  }

  const products = await Product.findAll({
    where: { slug: { [Op.in]: uniqueSlugs }, is_active: true },
    include: [
      { model: ProductCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: ProductImage, as: 'images', order: [['display_order', 'ASC']], required: false },
      {
        model: ProductSpecification,
        as: 'specifications',
        order: [['display_order', 'ASC']],
        required: false,
      },
    ],
  });

  // Preserve requested slug order
  const ordered = uniqueSlugs
    .map((s) => products.find((p) => p.slug === s))
    .filter(Boolean);

  if (ordered.length < 2) {
    throw new AppError('At least 2 active products are required for comparison.', 404);
  }

  // Only include compatible specification keys (present in >= 2 selected products)
  const keyCounts = new Map();
  const keyLabels = new Map();
  ordered.forEach((prod) => {
    const seenForProduct = new Set();
    (prod.specifications || []).forEach((spec) => {
      const normalizedKey = String(spec.spec_key || '').trim().toLowerCase();
      if (!normalizedKey || seenForProduct.has(normalizedKey)) return;
      seenForProduct.add(normalizedKey);
      keyCounts.set(normalizedKey, (keyCounts.get(normalizedKey) || 0) + 1);
      if (!keyLabels.has(normalizedKey)) {
        keyLabels.set(normalizedKey, spec.spec_key.trim());
      }
    });
  });

  const compatibleSpecKeys = [...keyCounts.entries()]
    .filter(([, count]) => count >= 2)
    .map(([normKey]) => ({
      key: normKey,
      label: keyLabels.get(normKey),
    }));

  return sendSuccess(res, {
    message: 'Product comparison data fetched',
    data: {
      products: ordered,
      compatibleSpecKeys,
    },
  });
});

/**
 * FEATURE 2: Smart Product Finder (Transparent Rule-Based Recommendation)
 * POST /api/v1/public/product-finder
 */
const FUNCTION_CATEGORY_MAP = {
  lifting: ['lifting-electromagnets', 'excavator-electromagnets'],
  separation: ['conveyor-magnets', 'magnetic-separators', 'plate-magnets'],
  feeding: ['vibrating-equipments'],
};

const MATERIAL_KEYWORDS = {
  ferrous_scrap: ['scrap', 'steel', 'iron', 'shredded', 'ingot', 'billet'],
  steel_plates_billets: ['plate', 'billet', 'slab', 'coil', 'sheet', 'steel'],
  coal_ash: ['coal', 'ash', 'boiler', 'power', 'thermal', 'clinker'],
  bulk_minerals: ['mineral', 'ore', 'mining', 'crusher', 'quarry', 'aggregate', 'cement'],
  foundry_sand: ['foundry', 'sand', 'casting', 'mould'],
  plastic_food_grains: ['plastic', 'grain', 'food', 'sugar', 'granule', 'powder', 'polymer'],
  other: [],
};

const OPERATING_KEYWORDS = {
  excavator_mounted: ['excavator', 'mobile', 'hydraulic', 'generator'],
  conveyor_line: ['conveyor', 'overband', 'pulley', 'belt', 'suspended'],
  hopper_chute_pipeline: ['hopper', 'chute', 'pipeline', 'plate', 'grill', 'drawer', 'drum'],
  heavy_duty_continuous: ['heavy', 'continuous', 'duty', 'mill', 'scrap', 'high'],
  high_temperature: ['hot', 'temperature', 'slag', 'foundry', 'furnace'],
  standard: [],
};

export const recommendProducts = asyncHandler(async (req, res) => {
  const {
    industry = '',
    material = '',
    functionType = '',
    application = '',
    operatingRequirement = '',
  } = req.body || {};

  const products = await Product.findAll({
    where: { is_active: true },
    include: [
      { model: ProductCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
      { model: ProductImage, as: 'images', required: false },
      { model: Industry, as: 'industries', attributes: ['id', 'name', 'slug'], required: false },
    ],
    order: [['display_order', 'ASC']],
  });

  const targetCategorySlugs = FUNCTION_CATEGORY_MAP[functionType] || [];
  const matKeywords = MATERIAL_KEYWORDS[material] || [];
  const opKeywords = OPERATING_KEYWORDS[operatingRequirement] || [];
  const appTokens = String(application)
    .toLowerCase()
    .split(/[\s,;]+/)
    .filter((t) => t.length >= 3);

  const scored = products.map((product) => {
    let score = 0;
    const matchReasons = [];
    const catSlug = product.category?.slug || '';
    const searchable = [
      product.name,
      product.short_description,
      product.introduction,
      ...(Array.isArray(product.applications_json) ? product.applications_json : []),
      ...(Array.isArray(product.features_json) ? product.features_json : []),
    ]
      .filter(Boolean)
      .join(' ')
      .toLowerCase();

    // Rule 1: Function (Lifting / Separation / Feeding)
    if (targetCategorySlugs.length > 0 && targetCategorySlugs.includes(catSlug)) {
      score += 40;
      matchReasons.push(`Matches primary function (${functionType}) in category ${product.category?.name}`);
    }

    // Rule 2: Industry association
    if (industry) {
      const indLower = industry.toLowerCase();
      const linkedIndustries = product.industries || [];
      const linkedMatch = linkedIndustries.some(
        (ind) => ind.slug?.toLowerCase() === indLower || ind.name?.toLowerCase().includes(indLower)
      );
      if (linkedMatch || searchable.includes(indLower)) {
        score += 25;
        matchReasons.push(`Configured for ${industry} industry applications`);
      }
    }

    // Rule 3: Material keywords
    const matchedMat = matKeywords.filter((kw) => searchable.includes(kw));
    if (matchedMat.length > 0) {
      score += Math.min(20, matchedMat.length * 8);
      matchReasons.push(`Suitable for handling material keywords: ${matchedMat.slice(0, 3).join(', ')}`);
    }

    // Rule 4: Operating requirement keywords
    const matchedOp = opKeywords.filter((kw) => searchable.includes(kw));
    if (matchedOp.length > 0) {
      score += Math.min(15, matchedOp.length * 7);
      matchReasons.push(`Aligns with operating setup (${operatingRequirement.replace(/_/g, ' ')})`);
    }

    // Rule 5: Application free-text tokens
    const matchedApp = appTokens.filter((tok) => searchable.includes(tok));
    if (matchedApp.length > 0) {
      score += Math.min(15, matchedApp.length * 5);
      matchReasons.push(`Matches application keywords: ${matchedApp.slice(0, 3).join(', ')}`);
    }

    return {
      product,
      score,
      matchReasons,
    };
  });

  const recommendations = scored
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);

  return sendSuccess(res, {
    message: 'Rule-based product recommendations generated',
    data: {
      recommendations,
      criteriaApplied: {
        industry: industry || null,
        material: material || null,
        functionType: functionType || null,
        application: application || null,
        operatingRequirement: operatingRequirement || null,
      },
      disclaimer:
        'Recommendations are generated using transparent category, industry, and application rules. Final equipment sizing and magnetic specifications require engineering review by Electro Flux.',
    },
  });
});

/**
 * FEATURE 8 (Privacy-Controlled View Counter):
 * POST /api/v1/public/products/:slug/view
 * Respects DNT header / opt-out flag; stores zero PII, IP, or cookies.
 */
export const trackProductView = asyncHandler(async (req, res) => {
  const dntHeader = req.get('DNT') === '1' || req.get('Sec-GPC') === '1';
  if (dntHeader || req.body?.doNotTrack === true) {
    return sendSuccess(res, { message: 'View tracking skipped per privacy preference', data: { tracked: false } });
  }

  const [updated] = await Product.increment('view_count', {
    by: 1,
    where: { slug: req.params.slug, is_active: true },
  });

  return sendSuccess(res, {
    message: 'Product view recorded',
    data: { tracked: Boolean(updated) },
  });
});

/**
 * FEATURE 8 (Admin Analytics):
 * GET /api/v1/admin/analytics
 */
export const getAdminAnalytics = asyncHandler(async (_req, res) => {
  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 5);
  sixMonthsAgo.setDate(1);
  sixMonthsAgo.setHours(0, 0, 0, 0);

  const [monthlyRaw, popularProductsRaw, statusRaw, mostViewedProducts] = await Promise.all([
    Enquiry.findAll({
      where: { created_at: { [Op.gte]: sixMonthsAgo } },
      attributes: [
        [fn('DATE_FORMAT', col('created_at'), '%Y-%m'), 'month'],
        [fn('COUNT', col('id')), 'count'],
      ],
      group: [literal("DATE_FORMAT(created_at, '%Y-%m')")],
      order: [[literal("DATE_FORMAT(created_at, '%Y-%m')"), 'ASC']],
      raw: true,
    }),
    Enquiry.findAll({
      where: { product_name: { [Op.ne]: null } },
      attributes: ['product_name', [fn('COUNT', col('id')), 'enquiries']],
      group: ['product_name'],
      order: [[literal('enquiries'), 'DESC']],
      limit: 6,
      raw: true,
    }),
    Enquiry.findAll({
      attributes: ['status', [fn('COUNT', col('id')), 'count']],
      group: ['status'],
      raw: true,
    }),
    Product.findAll({
      where: { is_active: true },
      attributes: ['id', 'name', 'slug', 'view_count'],
      include: [{ model: ProductCategory, as: 'category', attributes: ['name'] }],
      order: [['view_count', 'DESC'], ['id', 'ASC']],
      limit: 6,
    }),
  ]);

  return sendSuccess(res, {
    message: 'Admin analytics fetched',
    data: {
      monthlyEnquiries: monthlyRaw.map((r) => ({ month: r.month, count: Number(r.count) })),
      popularProducts: popularProductsRaw.map((r) => ({
        productName: r.product_name,
        enquiries: Number(r.enquiries),
      })),
      enquiryConversionStatuses: statusRaw.map((r) => ({
        status: r.status,
        count: Number(r.count),
      })),
      mostViewedProducts: mostViewedProducts.map((p) => ({
        id: p.id,
        name: p.name,
        slug: p.slug,
        category: p.category?.name || 'Uncategorized',
        viewCount: Number(p.view_count || 0),
      })),
      privacyNotice:
        'Product page view counts are aggregated anonymously without storing IP addresses, cookies, or user identifiers, and honor browser DNT/GPC signals.',
    },
  });
});
