import { Router } from 'express';
import * as contactController from '../controllers/contactController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', contactController.getContact);
router.post('/', authenticate, contactController.updateContact);

export default router;
