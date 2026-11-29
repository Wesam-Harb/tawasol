import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const connectDB = async () => {
  try {
    const connectionString = process.env.MONGODB_CONNETION_STRING;
    if (!connectionString) {
      throw new Error(
        "MONGODB_CONNETION_STRING is not defined in the environment variables.",
      );
    }
    await mongoose.connect(connectionString);
    console.log(`MongoDB connected successfully `);
  } catch (error) {
    console.error("Error connecting to MongoDB:", error);
    process.exit(1);
  }
};

export default connectDB;
