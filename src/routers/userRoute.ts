import express from "express";
import { userMiddleWare } from "../middleware/authMiddleware";
import { getUserProfileController } from "../controllers/userController.js";
const userRouter = express.Router();

userRouter.get("/profile", userMiddleWare, getUserProfileController);

export default userRouter;
