import multer from 'multer';
import AppError from '../utils/AppError.js';

const storage = multer.memoryStorage();

const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp'];
const DOC_MIMES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];
const PDF_MIMES = ['application/pdf'];

const createFilter = (allowedMimes, label) => (_req, file, cb) => {
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new AppError(`Invalid file type for ${file.fieldname}. Allowed: ${label}`, 400), false);
  }
};

export const uploadImages = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFilter(IMAGE_MIMES, 'JPEG, PNG, WebP'),
});

export const uploadResume = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: createFilter(DOC_MIMES, 'PDF, DOC, DOCX'),
});

export const uploadPdf = multer({
  storage,
  limits: { fileSize: 15 * 1024 * 1024 },
  fileFilter: createFilter(PDF_MIMES, 'PDF'),
});

export const uploadAttachment = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: createFilter([...IMAGE_MIMES, ...DOC_MIMES], 'PDF, DOC, DOCX, JPEG, PNG, WebP'),
});
