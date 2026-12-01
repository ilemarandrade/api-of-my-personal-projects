import express, { NextFunction, Request, Response } from 'express';
import multer from 'multer';
import { rateLimit } from 'express-rate-limit';
import handleTraductions from '../../shared/i18n/handleTraductions.js';
import chefController from './controller.js';

const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const INVALID_TYPE = 'INVALID_IMAGE_TYPE';

const translate = (req: Request, key: string) =>
  handleTraductions(req.headers.lang as string | undefined).t(key);

// Chef only: every call spends OpenAI tokens.
const limiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  handler: (req, res) => {
    res.status(429).send({ message: translate(req, 'chef.rate_limited') });
  },
});

const uploadImage = multer({
  storage: multer.memoryStorage(),
  // fieldSize: 500 chars of preferences in UTF-8 (up to 4 bytes each)
  limits: { fileSize: 4 * 1024 * 1024, files: 1, fieldSize: 2048 },
  fileFilter: (_req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error(INVALID_TYPE));
    }
  },
}).single('image');

// Turns multer errors into the API's translated 400 responses.
const upload = (req: Request, res: Response, next: NextFunction) => {
  uploadImage(req, res, (error: unknown) => {
    if (!error) {
      next();
      return;
    }

    // other multer limits and malformed multipart bodies
    let key = 'chef.invalid_request';
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') key = 'chef.image_too_large';
      if (error.code === 'LIMIT_FIELD_VALUE') key = 'chef.preferences_too_long';
      if (
        error.code === 'LIMIT_UNEXPECTED_FILE' ||
        error.code === 'LIMIT_FILE_COUNT'
      ) {
        key = 'chef.image_required';
      }
    } else if (error instanceof Error && error.message === INVALID_TYPE) {
      key = 'chef.invalid_image_type';
    }

    res.status(400).send({ message: translate(req, key) });
  });
};

const router = express.Router();

router.post('/suggest', limiter, upload, chefController.suggest);

export default router;
