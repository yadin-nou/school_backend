import express, { response } from "express";

import { Request, Response, NextFunction } from "express";
import { insertNewUser } from "../controllers/authControllers";
const authRouter = express.Router();

authRouter.post("/register", insertNewUser);

export default authRouter;
