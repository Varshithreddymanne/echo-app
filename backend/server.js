import express from "express";
import mongoose from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);

app.get("/", (req,res) => {
    res.send("Echo backend is live")
});

const connectDB = async() => {
    try{
        await mongoose.connect(process.env.MONGO_URI, {
        });
        console.log("MongoDB connected");
        
        const PORT =  process.env.PORT || 5000;
        app.listen(PORT, () => {
            console.log(`Server is running on http://localhost:${PORT}`);
        });
    }catch(error) {
        console.error("MongoDB connection failed", error.message);
        process.exit(1);
    }
};
connectDB();


