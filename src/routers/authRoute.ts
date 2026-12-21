import express, { response } from "express";

import { Request, Response, NextFunction } from "express";
import {
  activateUser,
  authGenerateOTPController,
  authResetPassword,
  insertNewUser,
  loginUserController,
  ReactivateUser,
} from "../controllers/authControllers";
import {
  ActiveUserValidation,
  loginDataValidation,
  newUserDataValidation,
  ReActiveUserValidation,
  resetPasswordOTPValidation,
} from "../middleware/validation/authDataValidation";
const authRouter = express.Router();

authRouter.post("/register", newUserDataValidation, insertNewUser);
authRouter.get("/login", loginDataValidation, loginUserController);
authRouter.post("/activate-user", ActiveUserValidation, activateUser);
authRouter.post("/reactivate-user", ReActiveUserValidation, ReactivateUser);
authRouter.post("/otp", ReActiveUserValidation, authGenerateOTPController);
authRouter.post("/reset-pwd", resetPasswordOTPValidation, authResetPassword);

export default authRouter;
