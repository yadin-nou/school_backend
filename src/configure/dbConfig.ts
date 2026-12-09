import mongoose from "mongoose";
const monGO_URL = process.env.MONGO_URL;

const dbConfig = async () => {
  if (!monGO_URL) {
    throw new Error("Provide MONGO_URL connection string");
  }
  return await mongoose.connect(monGO_URL);
};

export default dbConfig;
