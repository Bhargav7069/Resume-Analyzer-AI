import mongoose from "mongoose";
import config from "../config/config.js";

const connectDB = async () => {
  try {
    const { connection } = await mongoose.connect(config.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    process.exit(1);
  }
};

export default connectDB;
