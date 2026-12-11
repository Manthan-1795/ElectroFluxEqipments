import { Op } from 'sequelize';
import { sequelize, Enquiry, EnquiryNote, Admin, Product } from '../models/index.js';
import { uploadBufferToCloudinary } from '../services/cloudinaryService.js';
import { sendNotificationEmail } from '../services/emailService.js';
import { generateEnquiryRef } from '../utils/referenceCode.js';
import AppError from '../utils/AppError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { sendSuccess } from '../utils/apiResponse.js';

export const createEnquiry = asyncHandler(async (req, res) => {
  const {
    productId,
    productCategory,
    productName,
    industry,
    quantityRequired,
    applicationDetails,
    enquiryType,
    name,
    companyName,
    designation,
    email,
    phone,
    message,
  } = req.body;

  const attachmentUrls = [];
  if (req.file) {
    const uploaded = await uploadBufferToCloudinary(req.file.buffer, {
      folder: 'electroflux/enquiries',
      resourceType: 'auto',
    });
    attachmentUrls.push(uploaded.url);
  }

  const referenceCode = generateEnquiryRef('EF-ENQ');

  const enquiry = await Enquiry.create({
    reference_code: referenceCode,
    product_id: productId || null,
    product_category: productCategory?.trim() || null,
    product_name: productName?.trim() || null,
    industry_name: industry?.trim() || null,
    quantity_required: quantityRequired?.trim() || null,
    application_details: applicationDetails?.trim() || null,
    enquiry_type: enquiryType || 'general',
    name: name.trim(),
    company_name: companyName?.trim() || null,
    designation: designation?.trim() || null,
    email: email.trim(),
    phone: phone.trim(),
    message: message?.trim() || null,
    attachment_urls_json: attachmentUrls.length > 0 ? attachmentUrls : null,
  });

  // Notify company sales team
  await sendNotificationEmail({
    subject: `[${referenceCode}] New Enquiry from ${enquiry.name}`,
    html: `
      <h2>New Customer Enquiry (${referenceCode})</h2>
      <p><strong>Name:</strong> ${enquiry.name}</p>
      <p><strong>Company:</strong> ${enquiry.company_name || '-'}</p>
      <p><strong>Designation:</strong> ${enquiry.designation || '-'}</p>
      <p><strong>Email:</strong> ${enquiry.email}</p>
      <p><strong>Phone:</strong> ${enquiry.phone}</p>
      <p><strong>Category:</strong> ${enquiry.product_category || '-'}</p>
      <p><strong>Product:</strong> ${enquiry.product_name || '-'}</p>
      <p><strong>Industry:</strong> ${enquiry.industry_name || '-'}</p>
      <p><strong>Quantity:</strong> ${enquiry.quantity_required || '-'}</p>
      <p><strong>Application Details:</strong> ${enquiry.application_details || '-'}</p>
      <p><strong>Message:</strong> ${enquiry.message || '-'}</p>
    `,
  }).catch(() => null);

  // Send acknowledgement email to customer
  await sendNotificationEmail({
    to: enquiry.email,
    subject: `Electro Flux Enquiry Received — Reference ${referenceCode}`,
    html: `
      <p>Dear ${enquiry.name},</p>
      <p>Thank you for contacting <strong>Electro Flux Equipments Pvt. Ltd.</strong></p>
      <p>Your enquiry has been logged with reference number: <strong>${referenceCode}</strong>.</p>
      <p>Our sales engineering team will review your requirements and get back to you shortly.</p>
      <p>Regards,<br/>Electro Flux Equipments Pvt. Ltd.<br/>Chennai, India | +91 44 2957 0945</p>
    `,
  }).catch(() => null);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Your enquiry has been received. Our engineering team will contact you shortly.',
    data: {
      id: enquiry.id,
      referenceCode: enquiry.reference_code,
      status: enquiry.status,
    },
  });
});

export const createServiceRepairEnquiry = asyncHandler(async (req, res) => {
  const {
    companyName,
    name,
    phone,
    email,
    address,
    magnetMake,
    magnetRefNumber,
    magnetOdMm,
    magnetHeightMm,
    magnetLwhMm,
    magnetKw,
    magnetQty,
  } = req.body;

  const uploadedUrls = [];
  if (req.files && Array.isArray(req.files)) {
    for (const file of req.files) {
      const uploaded = await uploadBufferToCloudinary(file.buffer, {
        folder: 'electroflux/repairs',
        resourceType: 'image',
      });
      uploadedUrls.push(uploaded.url);
    }
  }

  const referenceCode = generateEnquiryRef('EF-SRV');

  const enquiry = await Enquiry.create({
    reference_code: referenceCode,
    enquiry_type: 'service_repair',
    name: name.trim(),
    company_name: companyName?.trim() || null,
    email: email.trim(),
    phone: phone.trim(),
    message: address?.trim() || null,
    product_name: `Service & Repair: ${magnetMake || 'Electromagnet'}`,
    quantity_required: magnetQty || null,
    service_details_json: {
      magnetMake,
      magnetRefNumber,
      magnetOdMm,
      magnetHeightMm,
      magnetLwhMm,
      magnetKw,
      magnetQty,
    },
    attachment_urls_json: uploadedUrls,
  });

  await sendNotificationEmail({
    to: enquiry.email,
    subject: `Electro Flux Service Request Received — ${referenceCode}`,
    html: `<p>Dear ${enquiry.name},</p><p>Your electromagnet service/repair request has been logged under reference <strong>${referenceCode}</strong>.</p>`,
  }).catch(() => null);

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Service & repair request submitted successfully.',
    data: { id: enquiry.id, referenceCode, attachments: uploadedUrls },
  });
});

const buildEnquiryWhere = (query) => {
  const { status, type, product, search } = query;
  const where = {};
  if (status) where.status = status;
  if (type) where.enquiry_type = type;
  if (product?.trim()) {
    where.product_name = { [Op.like]: `%${product.trim()}%` };
  }
  if (search?.trim()) {
    const term = `%${search.trim()}%`;
    where[Op.or] = [
      { reference_code: { [Op.like]: term } },
      { name: { [Op.like]: term } },
      { email: { [Op.like]: term } },
      { company_name: { [Op.like]: term } },
      { product_name: { [Op.like]: term } },
    ];
  }
  return where;
};

export const getAdminEnquiries = asyncHandler(async (req, res) => {
  const { sort = 'desc', page = 1, limit = 20 } = req.query;
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));
  const sortDir = sort.toLowerCase() === 'asc' ? 'ASC' : 'DESC';

  const { count, rows } = await Enquiry.findAndCountAll({
    where: buildEnquiryWhere(req.query),
    include: [
      { model: Product, as: 'product', attributes: ['id', 'name', 'slug'] },
      { model: Admin, as: 'assignee', attributes: ['id', 'name', 'email'] },
    ],
    order: [['created_at', sortDir]],
    limit: limitNum,
    offset: (pageNum - 1) * limitNum,
  });

  return sendSuccess(res, {
    message: 'Enquiries fetched',
    data: rows,
    meta: { page: pageNum, limit: limitNum, total: count, totalPages: Math.max(1, Math.ceil(count / limitNum)) },
  });
});

export const exportEnquiriesCsv = asyncHandler(async (req, res) => {
  const rows = await Enquiry.findAll({
    where: buildEnquiryWhere(req.query),
    include: [{ model: Admin, as: 'assignee', attributes: ['name'] }],
    order: [['created_at', 'DESC']],
  });

  const escapeCsv = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const headers = [
    'Reference Code',
    'Type',
    'Status',
    'Name',
    'Email',
    'Phone',
    'Company',
    'Designation',
    'Category',
    'Product',
    'Industry',
    'Quantity',
    'Assigned To',
    'Created At',
  ];

  const lines = [headers.map(escapeCsv).join(',')];
  for (const r of rows) {
    lines.push(
      [
        r.reference_code,
        r.enquiry_type,
        r.status,
        r.name,
        r.email,
        r.phone,
        r.company_name,
        r.designation,
        r.product_category,
        r.product_name,
        r.industry_name,
        r.quantity_required,
        r.assignee?.name || '',
        r.created_at?.toISOString() || '',
      ]
        .map(escapeCsv)
        .join(',')
    );
  }

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="electroflux-enquiries.csv"');
  return res.status(200).send(lines.join('\n'));
});

export const getEnquiryById = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByPk(req.params.id, {
    include: [
      { model: Product, as: 'product', attributes: ['id', 'name', 'slug'] },
      { model: Admin, as: 'assignee', attributes: ['id', 'name', 'email'] },
      {
        model: EnquiryNote,
        as: 'notes',
        include: [{ model: Admin, as: 'author', attributes: ['id', 'name', 'role'] }],
        order: [['created_at', 'DESC']],
      },
    ],
  });
  if (!enquiry) throw new AppError('Enquiry not found', 404);
  return sendSuccess(res, { message: 'Enquiry details fetched', data: enquiry });
});

export const updateEnquiryAndAddNote = asyncHandler(async (req, res) => {
  const { status, assigned_admin_id, note } = req.body;

  const updated = await sequelize.transaction(async (t) => {
    const enquiry = await Enquiry.findByPk(req.params.id, { transaction: t });
    if (!enquiry) throw new AppError('Enquiry not found', 404);

    const patch = {};
    if (status) patch.status = status;
    if (assigned_admin_id !== undefined) patch.assigned_admin_id = assigned_admin_id;
    if (Object.keys(patch).length > 0) {
      await enquiry.update(patch, { transaction: t });
    }

    if (note && note.trim()) {
      await EnquiryNote.create(
        {
          enquiry_id: enquiry.id,
          admin_id: req.admin.id,
          note: note.trim(),
        },
        { transaction: t }
      );
    }

    return Enquiry.findByPk(enquiry.id, {
      include: [
        { model: Admin, as: 'assignee', attributes: ['id', 'name', 'email'] },
        { model: EnquiryNote, as: 'notes', include: [{ model: Admin, as: 'author', attributes: ['id', 'name', 'role'] }] },
      ],
      transaction: t,
    });
  });

  return sendSuccess(res, { message: 'Enquiry updated', data: updated });
});

export const deleteEnquiry = asyncHandler(async (req, res) => {
  const enquiry = await Enquiry.findByPk(req.params.id);
  if (!enquiry) throw new AppError('Enquiry not found', 404);
  await enquiry.destroy();
  return sendSuccess(res, { message: 'Enquiry deleted' });
});
