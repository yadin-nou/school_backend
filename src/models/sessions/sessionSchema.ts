import mongoose from "mongoose";

const minutes: number = 45;

const sessionSchema = new mongoose.Schema(
  {
    token: {
      type: String,
      required: true,
    },
    association: {
      type: String,
    },
    expire: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + minutes * 60 * 1000), //45 minutes expired
      expires: 0,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("session", sessionSchema);
