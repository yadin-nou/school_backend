import sessionSchema from "./sessionSchema.js";

// insert new session
type NewSession = {
  token?: string;
  association?: string;
  expire?: Date;
};

export const createNewSession = (sessionObj: NewSession) => {
  return new sessionSchema(sessionObj).save();
};

type deleteFilter = {
  _id?: string;
  token?: string;
  association?: string;
};

export const deleteSession = (filter: deleteFilter) => {
  return sessionSchema.findOneAndDelete(filter);
};
export const getSession = (filter: NewSession) => {
  return sessionSchema.findOne(filter);
};
