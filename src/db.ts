import mongoose from "mongoose";

const connectDB = async () => {
  try {
    await mongoose.connect(process.env.DB_URI as string, {
      dbName: process.env.DB_NAME as string,
    });

    console.log("Connected to MongoDB!");
  } catch (err) {
    console.error(`Error: ${err}`);
    process.exit(1);
  }
};

export const disconnectDB = async () => {
  await mongoose.connection.close();
}

export default connectDB;