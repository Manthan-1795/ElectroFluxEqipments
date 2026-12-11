import { Router } from 'express';
import { getHomeData } from '../controllers/publicController.js';
import {
  getAllCategories,
  getProducts,
  getProductBySlug,
  getRelatedProducts,
  getProductBrochures,
} from '../controllers/productController.js';
import {
  getAllIndustries,
  getIndustryBySlug,
  getAllServices,
  getServiceBySlug,
} from '../controllers/industryServiceController.js';

const router = Router();

router.get('/home', getHomeData);
router.get('/categories', getAllCategories);
router.get('/products', getProducts);
router.get('/products/:slug', getProductBySlug);
router.get('/products/:slug/related', getRelatedProducts);
router.get('/brochures', getProductBrochures);

router.get('/industries', getAllIndustries);
router.get('/industries/:slug', getIndustryBySlug);

router.get('/services', getAllServices);
router.get('/services/:slug', getServiceBySlug);

export default router;
