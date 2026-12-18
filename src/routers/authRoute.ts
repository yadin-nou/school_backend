import express, { response } from "express";

import { Request, Response, NextFunction } from "express";
import { activateUser, insertNewUser } from "../controllers/authControllers";
const authRouter = express.Router();

authRouter.post("/register", insertNewUser);
authRouter.post("/activate-user", activateUser);

export default authRouter;
