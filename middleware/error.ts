import { NextFunction, Request, Response } from "express";
import ErrorHandler from "../utils/ErrorHandler";

export const errorMiddleware = (
  err: any,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  err.statusCode = err.statusCode || 500;
  err.message = err.message || "Internal server error";

  // Wrong MongoDB ID error (CastError)
  if (err.name === "CastError") {
    const message = `Resource not found. Invalid: ${err.path}`;

    err = new ErrorHandler(message, 400);
  }

  // Duplicate key error (MongoDB error code 11000)
  if (err.code === 11000) {
    const message = `Duplicate ${Object.keys(err.keyValue)} entered`;

    err = new ErrorHandler(message, 400);
  }

  // wrong jwt error (Placeholder based on the image comment)
  if (err.name === "JsonWebTokenError") {
    const message = `JSON Web Token is invalid. Try Again!!!`;
    err = new ErrorHandler(message, 401);
  }

  // JWT EXPIRE error
  if (err.name === "TokenExpiredError") {
    const message = `JSON Web Token is Expired. Try Again!!!`;
    err = new ErrorHandler(message, 401);
  }

  // 3. Send the final, normalized error response
  res.status(err.statusCode).json({
    success: false,
    message: err.message,
  });
};
