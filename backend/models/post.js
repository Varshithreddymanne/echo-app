import mongoose from "mongoose";

const postSchema = new mongoose.Schema({
    title: { type: String, required: true},
    content: { type: String, required: true},
    author:{ type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }, 
    likes:[{ type: mongoose.Schema.Types.ObjectId, ref: "User"}],
    dislikes: [{ type: mongoose.Schema.Types.ObjectId, ref: "User"}],
    comments: [{ text: { type: String, required: true}, author: {type: mongoose.Schema.Types.ObjectId, ref: "User", required: true}, createdAt: {type: Date, default: Date.now}}] 
}, {timestamps: true});

export default mongoose.model("Post", postSchema);