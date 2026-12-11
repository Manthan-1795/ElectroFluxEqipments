import jwt from 'jsonwebtoken';
import env from '../config/env.js';
import { Admin } from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';

export const authenticateAdmin = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Provide a Bearer token.', 401);
  }

  const token = authHeader.slice(7).trim();
  const decoded = jwt.verify(token, env.jwt.secret);

  const admin = await Admin.findByPk(decoded.id);
  if (!admin || !admin.is_active) {
    throw new AppError('Admin account is inactive or no longer exists.', 401);
  }

  req.admin = admin;
  next();
});
