import type { NextFunction, Request, Response } from "express";
import AppError from "../utils/appError";


const globalErrorHandler = (err: any, req: Request, res: Response, next: NextFunction) => {
  const isKnown = err instanceof AppError;
  const statusCode = isKnown ? err.statusCode : 500;
  res.status(statusCode).json({
    success: false,
    message: isKnown ? err.message : "Internal Server Error",
    ...(isKnown && err.errors ? { errors: err.errors } : {}),
  });
};

export default globalErrorHandler;