import mongoose from "mongoose";
import config from "../config/config.js";

const connectDb = async () => {

    try {

        await mongoose.connect(config.MONGO_URI);
        console.log("Connected to the database successfully!");
    }
    catch (error) {

        console.error("Error connecting to the database:", error);

    }
}

export default connectDb;