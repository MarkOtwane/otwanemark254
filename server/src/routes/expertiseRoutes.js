import { Router } from 'express';
import * as expertiseController from '../controllers/expertiseController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', expertiseController.getExpertise);
router.post('/', authenticate, expertiseController.createExpertise);
router.put('/:id', authenticate, expertiseController.updateExpertise);
router.delete('/:id', authenticate, expertiseController.deleteExpertise);

export default router;
