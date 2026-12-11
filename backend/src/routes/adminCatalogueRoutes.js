import { Router } from 'express';
import {
  createCategory,
  updateCategory,
  deleteCategory,
  createProduct,
  updateProduct,
  deleteProduct,
  addProductImage,
  addProductBrochure,
  addProductSpec,
  createIndustry,
  updateIndustry,
  deleteIndustry,
  assignIndustryProduct,
  createService,
  updateService,
  deleteService,
} from '../controllers/adminCatalogueController.js';

const router = Router();

router.post('/categories', createCategory);
router.put('/categories/:id', updateCategory);
router.delete('/categories/:id', deleteCategory);

router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.delete('/products/:id', deleteProduct);
router.post('/products/:id/images', addProductImage);
router.post('/products/:id/brochures', addProductBrochure);
router.post('/products/:id/specs', addProductSpec);

router.post('/industries', createIndustry);
router.put('/industries/:id', updateIndustry);
router.delete('/industries/:id', deleteIndustry);
router.post('/industries/:id/products', assignIndustryProduct);

router.post('/services', createService);
router.put('/services/:id', updateService);
router.delete('/services/:id', deleteService);

export default router;
