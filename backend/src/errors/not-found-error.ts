class NotFoundError extends Error {
  public statusCode = 404;

  constructor(message: string = 'Не найдено') {
    super(message);
    this.name = 'NotFoundError';
  }
}

export default NotFoundError;
