import { Request, Response, NextFunction } from 'express';
import { Error as MongooseError } from 'mongoose';
import { isCelebrateError } from 'celebrate';

const errorHandler = (
  err: Error & { statusCode?: number },
  _req: Request,
  res: Response,
  _next: NextFunction,
): void => {
  let statusCode = 500;
  let message = 'Внутренняя ошибка сервера';

  if (isCelebrateError(err)) {
    const details = err.details.get('body')
      || err.details.get('params')
      || err.details.get('query')
      || err.details.get('headers');
    statusCode = 400;
    message = details?.message || 'Ошибка валидации данных';
  } else if (err instanceof MongooseError.ValidationError) {
    statusCode = 400;
    message = err.message;
  } else if (err instanceof MongooseError.CastError) {
    statusCode = 400;
    message = 'Передан не валидный ID';
  } else if (err instanceof Error && err.message.includes('E11000')) {
    statusCode = 409;
    message = err.message.includes('users')
      ? 'Пользователь с таким email уже существует'
      : 'Товар с таким заголовком уже существует';
  } else if (err.statusCode) {
    statusCode = err.statusCode;
    message = err.message;
  }

  res.status(statusCode).json({ message });
};

export default errorHandler;
