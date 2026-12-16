import { Router } from 'express';
import * as aboutController from '../controllers/aboutController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.get('/', aboutController.getAbout);
router.post('/', authenticate, aboutController.updateAbout);
router.get('/quick-facts', aboutController.getQuickFacts);
router.post('/quick-facts', authenticate, aboutController.upsertQuickFact);
router.put('/quick-facts/:id', authenticate, aboutController.updateQuickFact);
router.delete('/quick-facts/:id', authenticate, aboutController.deleteQuickFact);

export default router;
