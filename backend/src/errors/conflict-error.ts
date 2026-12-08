class ConflictError extends Error {
  public statusCode = 409;

  constructor(message: string = 'Конфликт данных') {
    super(message);
    this.name = 'ConflictError';
  }
}

export default ConflictError;
