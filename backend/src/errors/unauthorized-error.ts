class UnauthorizedError extends Error {
  public statusCode = 401;

  constructor(message: string = 'Необходима авторизация') {
    super(message);
    this.name = 'UnauthorizedError';
  }
}

export default UnauthorizedError;
