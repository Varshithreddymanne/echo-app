import jwt from "jsonwebtoken";
import User from "../models/User.js";

export const authMiddleware =  async(req, res, next) => {
    try{
        console.log("incoming headers: ",req.headers);
        const authHeader = req.headers.authorization;
        console.log("AuthHeader: ",authHeader);
        if(!authHeader || !authHeader.startsWith("Bearer ")){
            return res.status(401).json({ error: "No token, Authorization denied"});
        }

        const token = authHeader.split(" ")[1];
        console.log("token: ", token);
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        console.log("Decoded: ", decoded);
        req.user = await User.findById(decoded.id).select("-password");
        next();
    }catch(error){
        console.error("auth error: ",error.message);
        return res.status(401).json({ error: "Invalid token" });
    }
};