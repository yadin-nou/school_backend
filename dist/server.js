"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const app = (0, express_1.default)();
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
app.listen(PORT, (error) => error
    ? console.log(error)
    : console.log("server is running at http://localhost:" + PORT));
