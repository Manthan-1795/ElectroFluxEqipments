import { Admin } from '../models/index.js';
import { comparePassword, hashPassword, signAdminToken } from '../services/authService.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const loginAdmin = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const admin = await Admin.scope('withPassword').findOne({
    where: { email: email.trim().toLowerCase() },
  });

  if (!admin || !admin.is_active) {
    throw new AppError('Invalid email or password.', 401);
  }

  const isMatch = await comparePassword(password, admin.password_hash);
  if (!isMatch) {
    throw new AppError('Invalid email or password.', 401);
  }

  await admin.update({ last_login_at: new Date() });
  const token = signAdminToken(admin);

  return sendSuccess(res, {
    message: 'Login successful',
    data: {
      token,
      admin: {
        id: admin.id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Authenticated admin profile',
    data: req.admin,
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const admin = await Admin.scope('withPassword').findByPk(req.admin.id);

  const valid = await comparePassword(currentPassword, admin.password_hash);
  if (!valid) {
    throw new AppError('Current password is incorrect.', 400);
  }

  const password_hash = await hashPassword(newPassword);
  await admin.update({ password_hash });

  return sendSuccess(res, { message: 'Password updated successfully' });
});
