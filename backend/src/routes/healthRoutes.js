import { Router } from 'express';
import sequelize from '../config/database.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (_req, res) => {
    await sequelize.authenticate();
    return sendSuccess(res, {
      message: 'Electro Flux API is healthy',
      data: {
        status: 'ok',
        database: 'connected',
        timestamp: new Date().toISOString(),
      },
    });
  })
);

export default router;
