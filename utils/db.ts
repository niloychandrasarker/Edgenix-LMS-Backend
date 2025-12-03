require ("dotenv").config();
import mongoose from "mongoose";

const dbUrl: string = process.env.DB_URL || "";

export const connectDB = async () => {
    try {
        await mongoose.connect(dbUrl).then((data:any) => {
            console.log(`Database connected with ${data.connection.host}`);
        });

    } catch (error) {
        console.error("Database connection failed:", error);
        setTimeout(connectDB, 5000); 
    }
};
export default connectDB;