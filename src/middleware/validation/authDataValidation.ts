import {
  EMAIL_REQ,
  FNAME_REQ,
  LNAME,
  LNAME_REQ,
  OTP_REQ,
  PASSWORD_REQ,
  PHONE_REQ,
  SESSION_REQ,
  SHORT_STR,
  SHORT_STR_REQ,
  TOKEN_REQ,
} from "./joiConst.js";

import { Request, Response, NextFunction } from "express";
import { validateData } from "./joiValidation.js";
import Joi from "joi";

export const loginDataValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const obj = {
    email: EMAIL_REQ,
    password: PASSWORD_REQ,
  };
  validateData({ req, res, next, obj });
};

export const newUserDataValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // obj is rule of Joi.schema to pass into in order  to check with the real data from body when it called.
  const obj: Record<string, Joi.Schema> = {
    fName: FNAME_REQ,
    lName: LNAME_REQ,
    email: EMAIL_REQ,
    phone: PHONE_REQ,
    password: PASSWORD_REQ,
    role: SHORT_STR,
  };
  validateData({ req, res, next, obj });
};
export const ActiveUserValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // obj is rule of Joi.schema to pass into in order  to check with the real data from body when it called.
  const obj: Record<string, Joi.Schema> = {
    sessionId: SESSION_REQ,
    t: TOKEN_REQ,
  };
  validateData({ req, res, next, obj });
};
export const ReActiveUserValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  // obj is rule of Joi.schema to pass into in order  to check with the real data from body when it called.
  const obj: Record<string, Joi.Schema> = {
    email: EMAIL_REQ,
  };
  validateData({ req, res, next, obj });
};

export const resetPasswordOTPValidation = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const obj = {
    email: EMAIL_REQ,
    password: PASSWORD_REQ,
    otp: OTP_REQ,
  };
  validateData({ req, res, next, obj });
};
