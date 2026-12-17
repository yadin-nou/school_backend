import sessionSchema from "./sessionSchema.js";

// insert new session
type NewSession = {
  token: string;
  association: string;
  expire?: Date;
};

export const createNewSession = (sessionObj: NewSession) => {
  return new sessionSchema(sessionObj).save();
};
