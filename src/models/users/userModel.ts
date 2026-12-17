import userSchema from "./userSchema.js";

//insert new user

export type userObj = {
  fName: string;
  lName: string;
  status: "active" | "inactive";
  role: "parent" | "admin" | "staff";
  email: string;
  phone: string;
  password: string;
  refreshJWT?: string;
  avatar?: string;
};

export const createNewUser = (user: userObj) => {
  return new userSchema(user).save();
};
