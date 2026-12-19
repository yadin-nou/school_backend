import Joi from "joi";
import { responseClient } from "../responseClient.js";
import { Request, Response, NextFunction } from "express";
import { userObj } from "../../models/users/userModel.js";

type RequstData = {
  req: Request;
  res: Response;
  next: NextFunction;
  obj: Record<string, Joi.Schema>;
  //obj: Record<string, Joi.Schema>. It means "an object whose values are Joi rules".
  //we will add this rule to check the data: Joi.object(obj)
};

export const validateData = ({ req, res, next, obj }: RequstData) => {
  //create schema or rules
  const schema = Joi.object(obj);
  //pass your data, req.body, to the schema,
  const value = schema.validate(req.body);
  if (value.error) {
    //  console.log(value.error.message);
    return responseClient({
      req,
      res,
      message: value.error.message,
      statusCode: 400,
    });
  }
  next();
  // if pass go next() or response error
};
