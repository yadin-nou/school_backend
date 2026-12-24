import {
  createNewSession,
  deleteSession,
  getSession,
} from "../models/sessions/sessionModel";
import { comparePassword, hassPassword } from "../utils/bcrypt";
import { v4 as uuidv4 } from "uuid";
import { Request, Response, NextFunction } from "express";
import { responseClient } from "../middleware/responseClient";
import {
  createNewUser,
  getUserByFilter,
  updateUser,
} from "../models/users/userModel";
import {
  sendUserEmailNotificationUpdatePasswordService,
  sendUserOTPCodeService,
  userAccountActivatedNotificationEmail,
  userActivationUrlEmail,
  UserOTP,
} from "../services/emailService";
import { getBothJWTS } from "../utils/jwt";
import { generateOTP } from "../utils/randomGenderate.js";

export const loginUserController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    /* get user by email */
    const { email, password } = req.body;
    //console.log(req.body);
    const user = await getUserByFilter({ email });

    // console.log(user);

    if (user?._id) {
      /*compare password */
      const isMatch = comparePassword(password, user?.password);
      /*if match */
      if (isMatch) {
        /*active? */
        if (user?.status === "active") {
          //create accessJWt
          // insert accessJWT to session collection
          //create refreshJWT
          // update refreshJWT to user collection
          const jwt = await getBothJWTS(email);
          return responseClient({
            req,
            res,
            message: "Login Successfully!",
            payload: jwt,
          });
        } else {
          /*inactive? */
          return responseClient({
            req,
            res,
            message: "User hasn't activate yet, please Re-activate!",
            statusCode: 401,
          });
        }
      } else {
        /*not match? */
        return responseClient({
          req,
          res,
          message: "Incorrect Email or Password!",
          statusCode: 401,
        });
      }
    } //end user?._id check
    return responseClient({
      req,
      res,
      message: "Login Unsuccessfully! Please try again!",
      statusCode: 401,
    });
  } catch (error) {
    if (error instanceof Error) {
      (error as Error & { statusCode?: number }).statusCode = 401;
      return responseClient({
        req,
        res,
        message: "Something went wrong! Please try again!",
        statusCode: 401,
      });
    }
  }
};

export const insertNewUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const front_url = process.env.URL_FRONTEND;
  try {
    // to do signup process
    //console.log(req.body);
    const { password } = req.body;
    // encrypt the password
    req.body.password = hassPassword(password);
    // receieve the user data
    const user = await createNewUser(req.body);
    // let session = {};
    if (user?._id) {
      // console.log(user);
      const session = await createNewSession({
        token: uuidv4(),
        association: user?.email,
        expire: new Date(Date.now() + 5 * 60 * 1000),
      });
      //   console.log(session);

      if (session?._id) {
        const url =
          front_url +
          "/activate-user?sessionId=" +
          session._id +
          "&t=" +
          session.token;
        await userActivationUrlEmail({
          email: user.email,
          name: user.fName,
          url: url,
        });
      }

      const message = "Successfull added,please check your email!";
      return responseClient({ req, res, message });
    }
    const message = "Unable to create user!";
    const statusCode = 400;
    responseClient({ req, res, message, statusCode });
  } catch (error) {
    if (error instanceof Error) {
      // instanceof Error checks whether it's a real error object.
      // if so, TypeScript treats error as an Error with a new statusCode, so you can read error.message

      (error as Error & { statusCode?: number }).statusCode = 400;
      if (error?.message.includes("E11000 duplicate key error collection")) {
        // add message to overwrite original message
        //error?.message = "The email is exist, try another email";
        return responseClient({
          req,
          res,
          message: "The email is exist, try another email",
          statusCode: 400,
        });
      }
    }

    next(error);
  }
};

export const activateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const front_url = process.env.URL_FRONTEND;
  try {
    const { sessionId, t } = req.body;

    const result = await deleteSession({
      _id: sessionId,
      token: t,
    });
    console.log(result, "after delete");
    // after delete successfull server response back with data have been deleted
    // so we can catch up association field which contain email.

    if (result?.association) {
      //update user collection via associatin email
      const user = await updateUser(
        { email: result.association },
        { status: "active" },
      );

      if (user?._id) {
        //console.log("after update active user", user.email, user.fName);
        const activateID = await userAccountActivatedNotificationEmail({
          email: user.email,
          name: user.fName,
          url: front_url + "/login",
        });
        const message = "Your email has been activated!";
        return responseClient({ req, res, message });
      } else {
        //console.log("No user matched for email:", result.association);
        await updateUser({ email: result.association }, { status: "inactive" });
        const message = "No user matched for email";
        return responseClient({ req, res, message });
      }
    } else {
      const message = "Your session has expired";
      const statusCode = 400;
      return responseClient({ req, res, message, statusCode });
    }
  } catch (error) {
    next(error);
  }
};

export const ReactivateUser = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const front_url = process.env.URL_FRONTEND;
  try {
    // receieve the user data
    const { email } = req.body;
    const user = await getUserByFilter({ email });
    if (user?.email) {
      /*check user active*/
      if (user?.status === "active") {
        const message = "This user is active, please login or reset password!";
        return responseClient({ req, res, message, statusCode: 401 });
      } else {
        /*user not active */
        const session = await createNewSession({
          token: uuidv4(),
          association: user?.email,
          expire: new Date(Date.now() + 5 * 60 * 1000),
        });
        //console.log(session);

        if (session?._id) {
          const url =
            front_url +
            "/activate-user?sessionId=" +
            session._id +
            "&t=" +
            session.token;
          await userActivationUrlEmail({
            email: user.email,
            name: user.fName,
            url: url,
          });
        }

        const message = "Please check your email to activate account!";
        return responseClient({ req, res, message });
      } //end user inactive
    } //end user id check
    const message = "No user exist in system, please signup!";
    const statusCode = 400;
    return responseClient({ req, res, message, statusCode });
  } catch (error) {
    if (error instanceof Error) {
      // instanceof Error checks whether it's a real error object.
      // if so, TypeScript treats error as an Error with a new statusCode, so you can read error.message
      (error as Error & { statusCode?: number }).statusCode = 400;
      return responseClient({
        req,
        res,
        message: " Something went wrong!",
        statusCode: 400,
      });
    }

    next(error);
  }
};

export const authGenerateOTPController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    //console.log(req.body);
    const { email } = req.body;
    //get user by email
    const user = await getUserByFilter({ email });
    if (user?.id) {
      const otp = generateOTP(6);
      const session = await createNewSession({
        token: otp,
        association: email,
        expire: new Date(Date.now() + 5 * 60 * 1000), // expire in 5 min time
      });
      if (session?._id) {
        //Send Email
        //email is typed string | null | undefined, and the service wants string.
        // TypeScript only knows a value can't be null, so we check it before the line that uses it.
        if (!session?.association || !session.token || !user?.fName) {
          throw Object.assign(new Error("Unable to send the OTP code"), {
            statusCode: 400,
          });
        }
        const obj: UserOTP = {
          email: session.association,
          name: user.fName,
          otp: session.token,
        };
        const sendOTP = await sendUserOTPCodeService(obj);
        //console.log(sendOTP, "email");
        if (sendOTP?.status === "success") {
          const message = "OTP has sent to your email!.Pleae check your email";
          //console.log(sendOTP.info.messageId);
          return responseClient({ req, res, message });
        } else {
          const message = "Unable to send Email";
          const statusCode = 401;
          return responseClient({ req, res, message, statusCode });
        }
      }
    } else {
      const message = "Email not found!";
      const statusCode = 401;
      return responseClient({ req, res, message, statusCode });
    }
  } catch (error) {
    next(error);
  }
};

export const authResetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  //const front_url = process.env.URL_FRONTEND;
  try {
    req.body.password = hassPassword(req.body.password);
    const { email, otp, password } = req.body;
    const session = await deleteSession({
      association: email,
      token: otp,
    });
    // const session = await getSession({ association: email, token: otp });
    //console.log(session);
    if (session?.association === email) {
      //update password
      const user = await updateUser({ email }, { password });

      if (user?._id) {
        //send confirmation email to customer
        sendUserEmailNotificationUpdatePasswordService({
          email: user.email,
          name: user.fName,
        });
        return responseClient({
          res,
          req,
          message: "Your password has been updated!",
        });
      } else {
        return responseClient({
          res,
          req,
          message: "Unable to reset password!,please try again!",
          statusCode: 401,
        });
      }
    } else {
      return responseClient({
        res,
        req,
        message: "Incorrect OTP!",
        statusCode: 401,
      });
    }
  } catch (error) {
    next(error);
  }
};
