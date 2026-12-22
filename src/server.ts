import express from "express";
import cors from "cors";
import morgan from "morgan";
import dbConfig from "./configure/dbConfig.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import authRouter from "./routers/authRoute.js";
import userRouter from "./routers/userRoute.js";
const app = express();
const PORT: number = Number(process.env.PORT) || 8000;

const authRouterLink = "/api/v1/auth";
const userRouteLink = "/api/v1/user";
app.use(cors());
app.use(morgan("tiny"));
app.use(express.json());
app.use(express.static("public"));
//server status reponse
app.get("/", (req, res) => {
  const message: string = "Server is live!";
  //responseClient({ req, res, message });
  return res.json({
    status: "success",
    message: "Sucessefully",
  });
});
// api endpoints for authentication
app.use(authRouterLink, authRouter);
app.use(userRouteLink, userRouter);
//erroHandle as global
app.use(errorHandler);
dbConfig()
  .then(() => {
    app.listen(PORT, (error) =>
      error
        ? console.log(error)
        : console.log("server is running at http://localhost:" + PORT),
    );
  })
  .catch((error) => console.log(error));
