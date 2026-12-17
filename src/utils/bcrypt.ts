import bcrypt from "bcrypt";

const saltRound = 15;

export const hassPassword = (pwd: string) => {
  return bcrypt.hashSync(pwd, saltRound);
};
export const comparePassword = (plainPass: string, hashPass: string) => {
  return bcrypt.compareSync(plainPass, hashPass);
};
