import express from "express";

const app = express();
const PORT = process.env.PORT || 8000;

//server status reponse
app.get("/", (req, res) => {
  const message = "Server is live!";
  //responseClient({ req, res, message });
  return res.json({
    status: "success",
    message: "Sucessefully",
  });
});
app.listen(PORT, (error) =>
  error
    ? console.log(error)
    : console.log("server is running at http://localhost:" + PORT),
);
