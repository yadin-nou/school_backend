import { NextFunction, Request, Response } from "express";

export const getUserProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    console.log(req.userInfo);
  } catch (error) {}
};
