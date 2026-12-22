import { NextFunction, Request, Response } from "express";
import { responseClient } from "./responseClient.js";
import {
  createAccessJWT,
  verifyAccessJWT,
  verifyRefreshJWT,
} from "../utils/jwt.js";
import { getSession } from "../models/sessions/sessionModel.js";
import { getUserByFilter, type userObj } from "../models/users/userModel.js";

export const userMiddleWare = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // get accessJWT
    const author = req.headers.authorization;
    if (!author?.startsWith("Bearer ")) {
      return responseClient({
        req,
        res,
        message: "Missing Token",
        statusCode: 401,
      });
    }
    //cut off Bearer with space before token
    const authorization = author?.slice("Bearer ".length);

    const isValid = verifyAccessJWT(authorization);
    //check type isValid if string or jwtobject
    if (typeof isValid !== "string") {
      //get email from session by token
      if (!isValid.email) {
        //check if only active user
        return responseClient({
          req,
          res,
          message: "jwt expired",
          statusCode: 401,
        });
      } else {
        //use email from token to get user from table user
        const session = await getSession({ token: authorization });
        //check if only active user
        if (session?._id) {
          const user = await getUserByFilter({ email: isValid.email });
          if (user?._id && user?.status === "active") {
            //send user information to next function
            req.userInfo = user;
            //console.log(req.userInfo);
            return next();
          } else {
            //user has not been activate the account yet
            return responseClient({
              req,
              res,
              message: "Unauthorized user!",
              statusCode: 400,
            });
          }
        } else {
          //table seesion empty  because auto delete session when expired
          //session not found in the table because of not the right user
          return responseClient({
            req,
            res,
            message: "jwt expired",
            statusCode: 401,
          });
        }
      }
    } else {
      //token can be expire
      //invalid
      return responseClient({
        req,
        res,
        message: "Invalid user",
        payload: isValid,
        statusCode: 401,
      });
    }
    //console.log(email);
  } catch (error) {
    if (error instanceof Error) {
      return responseClient({
        req,
        res,
        message: error.message,
        statusCode: 400,
      });
    }
  }
};

export const adminAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    req.userInfo.role === "admin"
      ? next()
      : responseClient({
          req,
          res,
          message: "You don't have access to this resources",
          statusCode: 403,
        });
  } catch (error) {
    next(error);
  }
};
export const staffAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    req.userInfo.role === "staff"
      ? next()
      : responseClient({
          req,
          res,
          message: "You don't have access to this resources",
          statusCode: 403,
        });
  } catch (error) {
    next(error);
  }
};
export const parentAuthMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    req.userInfo.role === "parrent"
      ? next()
      : responseClient({
          req,
          res,
          message: "You don't have access to this resources",
          statusCode: 403,
        });
  } catch (error) {
    next(error);
  }
};

export const renewRefreshJWTMiddleWare = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // get accessJWT
    const author = req.headers.authorization;

    if (!author?.startsWith("Bearer ")) {
      return responseClient({
        req,
        res,
        message: "Missing Token",
        statusCode: 401,
      });
    }
    //cut off Bearer with space before token
    const authorization = author?.slice("Bearer ".length);

    const isValid = verifyRefreshJWT(authorization);
    //check type isValid if string or jwtobject
    //console.log(isValid);
    if (typeof isValid !== "string") {
      //get email from session by token
      if (!isValid.email) {
        //check if only active user
        return responseClient({
          req,
          res,
          message: "jwt expired",
          statusCode: 401,
        });
      } else {
        //check the user to get refreshJWT
        const user = await getUserByFilter({
          email: isValid.email,
          refreshJWT: authorization,
        });
        if (user?._id) {
          const token = await createAccessJWT(isValid.email);
          console.log("renew Token");
          return responseClient({
            req,
            res,
            message: "New AccessJWT",
            payload: token,
          });
        } else {
          return responseClient({
            req,
            res,
            message: "Unauthorized user!",
            statusCode: 400,
          });
        }
      }
    } else {
      //token can be expire
      //invalid
      return responseClient({
        req,
        res,
        message: "Invalid user",
        payload: isValid,
        statusCode: 401,
      });
    }
    //console.log(email);
  } catch (error) {
    if (error instanceof Error) {
      return responseClient({
        req,
        res,
        message: error.message,
        statusCode: 400,
      });
    }
  }
};
