import { Router } from 'express';
import * as testimonialController from '../controllers/testimonialController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', testimonialController.getTestimonials);
router.post('/', authenticate, testimonialController.createTestimonial);
router.put('/:id', authenticate, testimonialController.updateTestimonial);
router.delete('/:id', authenticate, testimonialController.deleteTestimonial);

export default router;
