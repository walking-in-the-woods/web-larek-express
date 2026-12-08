class InternalServerError extends Error {
  public statusCode = 500;

  constructor(message: string = 'Внутренняя ошибка сервера') {
    super(message);
    this.name = 'InternalServerError';
  }
}

export default InternalServerError;
