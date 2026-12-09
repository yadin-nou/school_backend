import express from "express";
import dbConfig from "./configure/dbConfig.js";

const app = express();
const PORT: number = Number(process.env.PORT) || 8000;

//server status reponse
app.get("/", (req, res) => {
  const message: string = "Server is live!";
  //responseClient({ req, res, message });
  return res.json({
    status: "success",
    message: "Sucessefully",
  });
});

dbConfig()
  .then(() => {
    app.listen(PORT, (error) =>
      error
        ? console.log(error)
        : console.log("server is running at http://localhost:" + PORT),
    );
  })
  .catch((error) => console.log(error));
