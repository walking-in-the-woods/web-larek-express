class BadRequestError extends Error {
  public statusCode = 400;

  constructor(message: string = 'Некорректный запрос') {
    super(message);
    this.name = 'BadRequestError';
  }
}

export default BadRequestError;
