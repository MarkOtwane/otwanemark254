import { Router } from 'express';
import * as siteContentController from '../controllers/siteContentController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', siteContentController.getSiteContent);
router.put('/', authenticate, siteContentController.updateSiteContent);

export default router;
