import { Request, Response, NextFunction } from 'express';
import config from '../config';
import BadRequestError from '../errors/bad-request-error';

const uploadFile = (
  req: Request,
  res: Response,
  next: NextFunction,
): void => {
  try {
    if (!req.file) {
      next(new BadRequestError('Файл не передан'));
      return;
    }

    const fileName = `/${config.UPLOAD_PATH}/${req.file.filename}`;
    res.json({ fileName, originalName: req.file.originalname });
  } catch (err) {
    next(err);
  }
};

export default uploadFile;
