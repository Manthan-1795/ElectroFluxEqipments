import { Enquiry } from '../models/index.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const submitEnquiry = asyncHandler(async (req, res) => {
  const { productName, enquiryType, name, companyName, designation, email, phone, message } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim()) {
    throw new AppError('Name, email, and phone number are required.', 400);
  }

  const enquiry = await Enquiry.create({
    product_name: productName?.trim() || null,
    enquiry_type: enquiryType || 'general',
    name: name.trim(),
    company_name: companyName?.trim() || null,
    designation: designation?.trim() || null,
    email: email.trim(),
    phone: phone.trim(),
    message: message?.trim() || null,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Your enquiry has been received. Our engineering team will contact you shortly.',
    data: { id: enquiry.id },
  });
});

export const submitBrochureLead = asyncHandler(async (req, res) => {
  const { productName, name, companyName, designation, email, phone } = req.body;

  if (!name?.trim() || !email?.trim() || !phone?.trim()) {
    throw new AppError('Name, email, and phone number are required to download the brochure.', 400);
  }

  const enquiry = await Enquiry.create({
    product_name: productName?.trim() || 'Full Product Catalogue',
    enquiry_type: 'brochure_download',
    name: name.trim(),
    company_name: companyName?.trim() || null,
    designation: designation?.trim() || null,
    email: email.trim(),
    phone: phone.trim(),
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Thank you. Your brochure download is ready.',
    data: {
      id: enquiry.id,
      brochureUrl: 'https://electrofluxpvtltd.com/wp-content/uploads/2024/06/Electro-Flux-Product-Catalogue.pdf',
    },
  });
});
