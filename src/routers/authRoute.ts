import express, { response } from "express";
import { inserNewUser } from "../controllers/authControllers.js";
import { Request, Response, NextFunction } from "express";
const authRouter = express.Router();

authRouter.post("/register", inserNewUser(req:request,res:response,next:NextFunction));

export default authRouter;
