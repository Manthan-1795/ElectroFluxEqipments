import { Router } from 'express';
import { submitEnquiry, submitBrochureLead } from '../controllers/submissionController.js';

const router = Router();

router.post('/enquiry', submitEnquiry);
router.post('/brochure', submitBrochureLead);

export default router;
