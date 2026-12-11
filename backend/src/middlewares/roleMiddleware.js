import AppError from '../utils/AppError.js';

export const authorizeRoles = (...allowedRoles) => (req, _res, next) => {
  if (!req.admin) {
    return next(new AppError('Authentication required.', 401));
  }
  if (!allowedRoles.includes(req.admin.role)) {
    return next(new AppError('Insufficient permissions for this operation.', 403));
  }
  return next();
};
