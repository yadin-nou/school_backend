import express, { response } from "express";

import { Request, Response, NextFunction } from "express";
import {
  activateUser,
  insertNewUser,
  ReactivateUser,
} from "../controllers/authControllers";
import {
  ActiveUserValidation,
  newUserDataValidation,
  ReActiveUserValidation,
} from "../middleware/validation/authDataValidation";
const authRouter = express.Router();

authRouter.post("/register", newUserDataValidation, insertNewUser);
authRouter.post("/activate-user", ActiveUserValidation, activateUser);
authRouter.post("/reactivate-user", ReActiveUserValidation, ReactivateUser);

export default authRouter;
