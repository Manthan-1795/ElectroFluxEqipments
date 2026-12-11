import crypto from 'crypto';

export const generateEnquiryRef = (prefix = 'EF-ENQ') => {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(2).toString('hex').toUpperCase();
  return `${prefix}-${datePart}-${randPart}`;
};
