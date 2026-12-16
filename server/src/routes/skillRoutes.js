import { Router } from 'express';
import * as skillController from '../controllers/skillController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', skillController.getSkills);
router.post('/', authenticate, skillController.createSkill);
router.put('/:id', authenticate, skillController.updateSkill);
router.delete('/:id', authenticate, skillController.deleteSkill);

export default router;
