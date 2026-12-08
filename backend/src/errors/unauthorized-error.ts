import AppError from './app-error';

class UnauthorizedError extends AppError {
  constructor(message: string = 'Необходима авторизация') {
    super(message, 401);
  }
}

export default UnauthorizedError;
