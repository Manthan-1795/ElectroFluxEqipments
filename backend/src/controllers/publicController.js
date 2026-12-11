import {
  Category,
  Product,
  Industry,
  ServiceType,
  Client,
  Testimonial,
  Faq,
  SiteSetting,
} from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const getHomeData = asyncHandler(async (_req, res) => {
  const [
    categories,
    featuredProducts,
    industries,
    services,
    clients,
    testimonials,
    faqs,
    settingsRows,
  ] = await Promise.all([
    Category.findAll({
      where: { is_active: true },
      order: [['display_order', 'ASC']],
    }),
    Product.findAll({
      where: { is_active: true, is_featured: true },
      include: [{ model: Category, as: 'category', attributes: ['id', 'name', 'slug'] }],
      order: [['display_order', 'ASC']],
    }),
    Industry.findAll({
      where: { is_active: true },
      order: [['display_order', 'ASC']],
    }),
    ServiceType.findAll({
      where: { is_active: true },
      order: [['display_order', 'ASC']],
    }),
    Client.findAll({
      where: { is_active: true, show_on_home: true },
      order: [['display_order', 'ASC']],
    }),
    Testimonial.findAll({
      where: { is_active: true, is_featured: true },
      order: [['id', 'ASC']],
    }),
    Faq.findAll({
      where: { is_active: true, scope: 'general' },
      order: [['display_order', 'ASC']],
    }),
    SiteSetting.findAll(),
  ]);

  const settings = {};
  for (const row of settingsRows) {
    try {
      settings[row.setting_key] = JSON.parse(row.setting_value);
    } catch {
      settings[row.setting_key] = row.setting_value;
    }
  }

  return sendSuccess(res, {
    message: 'Homepage data fetched successfully',
    data: {
      categories,
      featuredProducts,
      industries,
      services,
      clients,
      testimonials,
      faqs,
      settings,
    },
  });
});

export const getCategories = asyncHandler(async (_req, res) => {
  const categories = await Category.findAll({
    where: { is_active: true },
    order: [['display_order', 'ASC']],
  });
  return sendSuccess(res, { message: 'Categories fetched', data: categories });
});

export const getIndustries = asyncHandler(async (_req, res) => {
  const industries = await Industry.findAll({
    where: { is_active: true },
    order: [['display_order', 'ASC']],
  });
  return sendSuccess(res, { message: 'Industries fetched', data: industries });
});
