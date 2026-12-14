import mongoose from "mongoose";
import { ENV } from "./ENV.js";

export const connectDb = async () => {
  if (!ENV.MONGODB_URL) {
    throw new Error("MONGODB_URL is not configured");
  }

  await mongoose.connect(ENV.MONGODB_URL, { serverSelectionTimeoutMS: 5000 });
  console.log("MongoDB connected");
};