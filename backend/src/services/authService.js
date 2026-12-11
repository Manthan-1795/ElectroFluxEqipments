import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

const SALT_ROUNDS = 12;

export const hashPassword = (plain) => bcrypt.hash(plain, SALT_ROUNDS);

export const comparePassword = (plain, hash) => bcrypt.compare(plain, hash);

export const signAdminToken = (admin) =>
  jwt.sign({ id: admin.id, email: admin.email, role: admin.role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
