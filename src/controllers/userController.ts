import { NextFunction, Request, Response } from "express";

export const getUserProfileController = (
  res: Response,
  req: Request,
  next: NextFunction,
) => {
  console.log(req.body.userInfo);
};
