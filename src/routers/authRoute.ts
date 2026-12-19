import express, { response } from "express";

import { Request, Response, NextFunction } from "express";
import { activateUser, insertNewUser } from "../controllers/authControllers";
import { newUserDataValidation } from "../middleware/validation/authDataValidation";
const authRouter = express.Router();

authRouter.post("/register", newUserDataValidation, insertNewUser);
authRouter.post("/activate-user", activateUser);

export default authRouter;
