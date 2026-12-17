import { createNewSession } from "../models/sessions/sessionModel";
import { hassPassword } from "../utils/bcrypt";
import { v4 as uuidv4 } from "uuid";
import { Request, Response, NextFunction } from "express";
import { responseClient } from "../middleware/responseClient";

export const inserNewUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const front_url = process.env.URL_FRONTEND;
  try {
    // to do signup process
    console.log(req.body);
    const { password } = req.body;
    // encrypt the password
    req.body.password = hassPassword(password);
    // receieve the user data
    const user = await createNewUser(req.body);
    let session = {};
    if (user?._id) {
      console.log(user);
      session = await createNewSession({
        token: uuidv4(),
        association: user?.email,
      });
      console.log(session);

      //   if (session?._id) {
      //     const url =
      //       front_url +
      //       "/activate-user?sessionId=" +
      //       session._id +
      //       "&t=" +
      //       session.token;
      //     await userActivationUrlEmail({
      //       email: user.email,
      //       name: user.fName,
      //       url: url,
      //     });
      //  }

      const message = "successfull added user";
      return responseClient({ req, res, message });
    }
    const message = "Unable to create user!";
    const statusCode = 400;
    responseClient({ req, res, message, statusCode });

    // create an uqique user activation link and send to their email
  } catch (error) {
    if (error.message.includes("E11000 duplicate key error collection")) {
      // add message to overwrite original message
      error.message = "The email is exist, try another email";
      error.statusCode = 400;
    }
    //console.log(error, "bean");

    next(error);
  }
};
