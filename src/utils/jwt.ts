import jwt from "jsonwebtoken";
import { createNewSession } from "../models/sessions/sessionModel";

type SessionToken = {
  token: string;
  association: string;
  expire: Date;
};

//Generate access JWT
export const createAccessJWT = async (email: string): Promise<string> => {
  const jwtAccess: string = process.env.JWT_ACCESS_SECRET
    ? process.env.JWT_ACCESS_SECRET
    : "";
  if (!jwtAccess) throw new Error("JWT_ACCESS_SECRET is missing in .env");
  const token = jwt.sign({ email }, jwtAccess, { expiresIn: "45m" });
  //store
  const obj: SessionToken = {
    token,
    association: email,
    expire: new Date(Date.now() + 45 * 60 * 1000),
  };
  await createNewSession(obj);
  return token;
};

// export const createRefreshJWT = (email: string) => {
//   const jwtRefresh: string = process.env.JWT_REFRESH_SECRET;
//   const token = jwt.sign({ email }, jwtRefresh, { expiresIn: "45m" });
//   const obj = {};
// };
