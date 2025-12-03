// utils > ErrorHandler.ts

class ErrorHandler extends Error {
  statusCode: Number;

  constructor(message:any, statusCode:Number){
    super(message);
    this.statusCode = statusCode;

    // A Node.js-specific optimization to clean up the stack trace
    Error.captureStackTrace(this, this.constructor);
  }
}

export default ErrorHandler;