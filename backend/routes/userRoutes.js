import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { authMiddleware } from "./auth.js";

const router = express.Router();

router.post("/register", async (req,res) => {
    try{
        const {username, email, password} = req.body || {};
        if(!username || !email || !password) {
            return res.status(400).json({error: "username,email and password are required"});
        }
        const existingUser = await User.findOne({ $or: [{username}, {email}]});
        if(existingUser){
            return res.status(400).json({error: "Username or email already exists"});
        }
        const hashed = await bcrypt.hash(password,10);
        const newUser = new User({username, email, password: hashed});
        await newUser.save();
        const userObj = newUser.toObject();
        delete userObj.password; 
        res.status(201).json({message: "User created Successfully", user: userObj});
    }catch(error){
        console.error("error in POST /api/users:",error);
        res.status(500).json({error: error.message});
    }
});

router.post("/login", async (req,res) => {
    try{
        const {email, password} = req.body || {};
        if(!email || !password){
            return res.status(400).json({error: "Email and Password are required to login."});
        }
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({error: "Invalid email or password"});
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if(!isMatch){
            return res.status(400).json({error: "Invalid email or password"});
        }
        const token = jwt.sign({id: user._id, email: user.email},process.env.JWT_SECRET,{expiresIn:"1h"});
        const userObj = user.toObject();
        delete userObj.password;
        res.json({message:"Login Successful", user: userObj, token});
    }catch(error){
        console.error("Error in LOGIN /api/users/login:",error);
        res.status(500).json({error: error.message});
    }
});

router.get("/", async (req,res) => {
    try {
        const users = await User.find().select("-password").lean();
        res.json(users);
    }catch(error){
        console.error("error in GET /api/users:", error);
        res.status(500).json({error: error.message});
    }
});

router.get("/profile", authMiddleware, (req,res) => {
    res.json({message: "Welcome to your profile", user: req.user});
});

export default router;