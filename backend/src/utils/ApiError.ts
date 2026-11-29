class ApiError extends Error {
  statusCode!: number;
  status!: string;
  message!: string;
  constructor() {
    super();
  }
  createError(statusCode: number, message: string, status: string) {
    this.message = message;
    this.statusCode = statusCode;
    this.status = status;
    return this;
  }
}
export default new ApiError();
