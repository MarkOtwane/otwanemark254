import { Router } from 'express';
import * as adminController from '../controllers/adminController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.post('/login', adminController.login);
router.post('/change-password', authenticate, adminController.changePassword);

export default router;
