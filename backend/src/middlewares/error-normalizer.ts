import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import { isCelebrateError } from 'celebrate';
import multer from 'multer';
import AppError from '../errors/app-error';
import BadRequestError from '../errors/bad-request-error';
import ConflictError from '../errors/conflict-error';
import InternalServerError from '../errors/internal-server-error';

// Человекочитаемые сообщения для кодов MulterError
const MULTER_MESSAGES: Record<string, string> = {
  LIMIT_FILE_SIZE: 'Превышен максимальный размер файла',
  LIMIT_FILE_COUNT: 'Слишком много файлов',
  LIMIT_UNEXPECTED_FILE: 'Неожиданное поле для загрузки файла',
  LIMIT_FIELD_COUNT: 'Слишком много полей в форме',
  LIMIT_FIELD_KEY: 'Слишком длинное имя поля в форме',
  LIMIT_FIELD_VALUE: 'Слишком длинное значение поля в форме',
  LIMIT_PART_COUNT: 'Слишком много частей в форме',
};

/**
 * Приводит любую ошибку к AppError (statusCode + message).
 * Дальше её можно просто отправить клиенту в errorHandler.
 */
const errorNormalizer = (
  err: Error & { statusCode?: number },
  _req: Request,
  _res: Response,
  next: NextFunction,
): void => {
  if (err instanceof AppError) {
    next(err);
    return;
  }

  if (isCelebrateError(err)) {
    const details = err.details.get('body')
      || err.details.get('params')
      || err.details.get('query')
      || err.details.get('headers');
    next(new BadRequestError(details?.message || 'Ошибка валидации данных'));
    return;
  }

  if (err instanceof MongooseError.ValidationError) {
    next(new BadRequestError(err.message));
    return;
  }

  if (err instanceof MongooseError.CastError) {
    next(new BadRequestError('Передан не валидный ID'));
    return;
  }

  if (err instanceof multer.MulterError) {
    next(new BadRequestError(MULTER_MESSAGES[err.code] || err.message));
    return;
  }

  if (err instanceof Error && err.message.includes('E11000')) {
    const message = err.message.includes('users')
      ? 'Пользователь с таким email уже существует'
      : 'Товар с таким заголовком уже существует';
    next(new ConflictError(message));
    return;
  }

  next(new InternalServerError());
};

export default errorNormalizer;
