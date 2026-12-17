import jwt from "jsonwebtoken";

type sessionToken = {
  token: string;
  assoication: string;
  expire: Date;
};

//Generate access JWT
export const createAccessJWT = (email: string): sessionToken => {
  const jwtAccess: string = process.env.JWT_ACCESS_SECRET
    ? process.env.JWT_ACCESS_SECRET
    : "";
  const token = jwt.sign({ email }, jwtAccess, { expiresIn: "45m" });
  //store
  const obj: sessionToken = {
    token,
    assoication: email,
    expire: new Date(Date.now() + 45 * 60 * 1000),
  };
  return obj;
};

// export const createRefreshJWT = (email: string) => {
//   const jwtRefresh: string = process.env.JWT_REFRESH_SECRET;
//   const token = jwt.sign({ email }, jwtRefresh, { expiresIn: "45m" });
//   const obj = {};
// };
