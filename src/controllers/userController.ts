import { NextFunction, Request, Response } from "express";
import { responseClient } from "../middleware/responseClient";

export const getUserProfileController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const user = req.userInfo;
    if (!user) {
      return responseClient({
        req,
        res,
        message: "User Not Found",
        statusCode: 400,
      });
    }
    user.password = undefined;
    user.refreshJWT = undefined;
    user._v = undefined;
    return responseClient({
      req,
      res,
      message: "Successfully",
      payload: user,
    });
  } catch (error) {
    next(error);
  }
};
