import { NextFunction, Request, Response } from "express";
import { responseClient } from "./responseClient.js";
import { verifyAccessJWT } from "../utils/jwt.js";

export const userMiddleWare = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    // get accessJWT
    const author = req.headers.authorization;
    if (!author?.startsWith("Bearer ")) {
      return responseClient({
        req,
        res,
        message: "Missing Token",
        statusCode: 401,
      });
    }
    //cut off Bearer with space before token
    const authorization = author?.slice("Bearer ".length);

    const isValid = verifyAccessJWT(authorization);
    if (isValid) {
      //get email from session by token
      // console.table(isValid);
      //use email from token to get user from table user
      //check if only active user
      return responseClient({
        req,
        res,
        message: "Done",
        payload: isValid,
      });
    } else {
      //token can be expire
      //invalid
      return responseClient({
        req,
        res,
        message: "invalid",
        payload: isValid,
      });
    }
    //console.log(email);
  } catch (error) {}
};

// export const adminAuthMiddleware = (req, res, next) => {
//   try {
//     req.userInfo.role === "admin"
//       ? next()
//       : responseClient({
//           req,
//           res,
//           message: "You don't have access to this resources",
//           statusCode: 403,
//         });
//   } catch (error) {
//     next(error);
//   }
// };

// export const renewRefreshJWTMiddleWare = async (req, res, next) => {
//   // get accessJWT
//   const { authorization } = req.headers;

//   let message = "Unauthorized token";
//   if (authorization) {
//     // check if valid
//     const decode = verifyRefreshJWT(authorization);

//     if (decode.email) {
//       // check if exist in session table
//       const user = await getUserOne({
//         email: decode.email,
//         refreshJWT: authorization,
//       });

//       if (user?._id) {
//         //create new accessJWT again
//         const token = await createAccesJWT(decode.email);
//         //return accessJWT
//         return responseClient({
//           req,
//           res,
//           message: "New accessJWT",
//           payload: token,
//         });
//       }
//     } else {
//       message =
//         decode.includes("jwt expired") || decode.includes("invalid")
//           ? decode
//           : "Unauthorized token";
//     }
//   }

//   responseClient({
//     req,
//     res,
//     message,
//     statusCode: 401,
//   });
// };
