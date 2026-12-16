import { Router } from 'express';
import multer from 'multer';
import { randomUUID } from 'node:crypto';
import { mkdir, chmod } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as educationController from '../controllers/educationController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();
const uploadDirectory = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../private_uploads/education');
const allowedTypes = new Map([
  ['.pdf', 'application/pdf'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.webp', 'image/webp'],
]);

const upload = multer({
  storage: multer.diskStorage({
    destination: async (req, file, callback) => {
      try {
        await mkdir(uploadDirectory, { recursive: true, mode: 0o700 });
        await chmod(uploadDirectory, 0o700);
        callback(null, uploadDirectory);
      } catch (error) {
        callback(error);
      }
    },
    filename: (req, file, callback) => callback(null, `${randomUUID()}.upload`),
  }),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.get(extension) !== file.mimetype) {
      return callback(Object.assign(new Error('Upload a PDF, JPEG, PNG, or WebP certificate (maximum 5 MB).'), { code: 'UNSUPPORTED_FILE_TYPE' }));
    }
    callback(null, true);
  },
});

const receiveCertificate = (req, res, next) => {
  upload.single('certificate')(req, res, (error) => {
    if (!error) return next();
    if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({ error: 'Certificate files must be 5 MB or smaller.' });
    }
    if (error instanceof multer.MulterError) {
      return res.status(400).json({ error: 'Only one certificate file can be uploaded.' });
    }
    if (error.code === 'UNSUPPORTED_FILE_TYPE') return res.status(400).json({ error: error.message });
    console.error('Certificate upload failed:', error);
    return res.status(500).json({ error: 'Unable to receive certificate upload.' });
  });
};

router.get('/', educationController.getEducation);
router.get('/:id/certificate', educationController.viewCertificate);
router.post('/', authenticate, receiveCertificate, educationController.createEducation);
router.put('/:id', authenticate, receiveCertificate, educationController.updateEducation);
router.delete('/:id', authenticate, educationController.deleteEducation);

export default router;
