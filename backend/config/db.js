const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    if (!process.env.MONGO_URL) {
      throw new Error("MONGO_URL environment variable is not defined! Please set MONGO_URL in your environment/dashboard variables.");
    }
    const conn = await mongoose.connect(process.env.MONGO_URL, {});
    console.log("MongoDB is connected");
  } catch (error) {
    console.log(`Error: ${error.message}`);
    process.exit(1);
  }
};

module.exports = connectDB;
