import mongoose from "mongoose";

export const connectDB = async () => {
  const url = process.env.MONGO_URL;
  if (!url) {
    console.error(
      "MONGO_URL is not set. Set process.env.MONGO_URL to your MongoDB connection string."
    );
    return;
  }

  try {
    await mongoose.connect(url, {});
    console.log("MongoDB connected successfully");
  } catch (err) {
    console.error("MongoDB connection error:", err);
    throw err;
  }
};
