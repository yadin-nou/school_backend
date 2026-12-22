import jwt from "jsonwebtoken";
import { createNewSession } from "../models/sessions/sessionModel";
import { updateUser, userObj } from "../models/users/userModel";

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
export const createRefreshJWT = async (email: string): Promise<string> => {
  const jwtRefresh: string = process.env.JWT_REFRESH_SECRET
    ? process.env.JWT_REFRESH_SECRET
    : "";
  if (!jwtRefresh) throw new Error("JWT_REFRESH_SECRET is missing in .env");
  const token = jwt.sign({ email }, jwtRefresh, { expiresIn: "30d" }); // 30 days expired
  //store
  await updateUser({ email }, { refreshJWT: token });
  return token;
};

export const getBothJWTS = async (email: string) => {
  return {
    accessJWT: await createAccessJWT(email),
    refreshJWT: await createRefreshJWT(email),
  };
};
// decode accessJWT

export const verifyAccessJWT = (token: string) => {
  try {
    const accessJWT = process.env.JWT_ACCESS_SECRET
      ? process.env.JWT_ACCESS_SECRET
      : "";
    // console.log(token);
    return jwt.verify(token, accessJWT);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Incorrect Access JWT";
    return { status: "error", message };
  }
};

// decode refreshJWT

export const verifyRefreshJWT = (token: string) => {
  try {
    const refreshJWT = process.env.JWT_REFRESH_SECRET
      ? process.env.JWT_REFRESH_SECRET
      : "";
    return jwt.verify(token, refreshJWT);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Incorrect Refresh JWT";
    return { status: "error", message };
  }
};
