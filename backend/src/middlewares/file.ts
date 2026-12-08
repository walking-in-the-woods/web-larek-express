import multer from 'multer';
import { Request } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import config from '../config';
import BadRequestError from '../errors/bad-request-error';

const ALLOWED_TYPES = [
  'image/png',
  'image/jpg',
  'image/jpeg',
  'image/gif',
  'image/svg+xml',
];

const MAX_SIZE = 10 * 1024 * 1024;

type UploadedFile = NonNullable<Request['file']>;

if (!fs.existsSync(config.TEMP_PATH)) {
  fs.mkdirSync(config.TEMP_PATH, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, config.TEMP_PATH),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${crypto.randomBytes(4).toString('hex')}${ext}`);
  },
});

const fileFilter = (
  _req: Request,
  file: UploadedFile,
  cb: multer.FileFilterCallback,
): void => {
  if (!ALLOWED_TYPES.includes(file.mimetype)) {
    cb(new BadRequestError('Недопустимый тип файла'));
    return;
  }
  cb(null, true);
};

const fileMiddleware = multer({
  storage,
  fileFilter,
  limits: { fileSize: MAX_SIZE },
});

export default fileMiddleware;
