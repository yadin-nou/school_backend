import type { Request, Response, NextFunction } from "express";
import { responseClient } from "./responseClient.js";

interface AppError extends Error {
  statusCode?: number;
}

export const errorHandler = (
  error: AppError,
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const statusCode = error.statusCode || 500;
  const message = error.message;
  responseClient({ req, res, statusCode, message });
};
