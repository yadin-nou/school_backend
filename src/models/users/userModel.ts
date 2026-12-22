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

type UpdateUserFilter = {
  _id?: string;
  email?: string;
  refreshJWT?: string;
};

export const updateUser = (
  filter: UpdateUserFilter,
  update: Partial<userObj>, // update only part fields in userObj
) => {
  return userSchema.findOneAndUpdate(filter, update, {
    returnDocument: "after",
    runValidators: true,
  });
};

export const getUserByFilter = (filter: UpdateUserFilter) => {
  return userSchema.findOne(filter);
};
