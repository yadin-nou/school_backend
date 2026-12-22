import express from "express";
import { userMiddleWare } from "../middleware/authMiddleware";

const userRouter = express();

userRouter.get("/profile", userMiddleWare);

export default userRouter;
