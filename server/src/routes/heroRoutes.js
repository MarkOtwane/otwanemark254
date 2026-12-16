import { Router } from 'express';
import * as heroController from '../controllers/heroController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', heroController.getHero);
router.post('/', authenticate, heroController.updateHero);
router.delete('/', authenticate, heroController.deleteHero);

export default router;
