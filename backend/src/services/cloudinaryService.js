import cloudinary from '../config/cloudinary.js';
import env from '../config/env.js';
import AppError from '../utils/AppError.js';

export const uploadBufferToCloudinary = (buffer, { folder = 'electroflux', resourceType = 'auto' } = {}) => {
  if (!env.cloudinary.cloudName || !env.cloudinary.apiKey || !env.cloudinary.apiSecret) {
    throw new AppError('Cloudinary is not configured in environment variables.', 503);
  }

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: resourceType },
      (error, result) => {
        if (error) return reject(new AppError(`Cloudinary upload failed: ${error.message}`, 502));
        return resolve({ url: result.secure_url, publicId: result.public_id });
      }
    );
    stream.end(buffer);
  });
};
