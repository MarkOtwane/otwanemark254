import { Router } from 'express';
import * as socialController from '../controllers/socialController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', socialController.getSocials);
router.post('/', authenticate, socialController.createSocial);
router.put('/:id', authenticate, socialController.updateSocial);
router.delete('/:id', authenticate, socialController.deleteSocial);

export default router;
