import express from "express";
import { authMiddleware } from "./auth.js";
import Post from "../models/post.js";
import post from "../models/post.js";

const router = express.Router();

router.post("/", authMiddleware, async (req,res) => {
    try {
        const { title, content } = req.body;
        const newPost = new Post({
            title, content, author: req.user.id,
        });
        await newPost.save();
        res.status(200).json(newPost);
    }catch(err){
        res.status(500).json({ message: `Error creating Post: ${err.message}`});
    }
});

router.get("/", async(req,res) => {
    try{
        const posts = await Post.find().populate("author","username").populate("comments.author", "username");
        res.json(posts);
    }catch(err){
        res.status(500).json({message: `Error fetching posts: ${err.message}`});
    }
});

router.get("/:id", async(req,res) => {
    try{
        const post = await Post.findById(req.params.id).populate("author", "username").populate("comments.author", "username");
        if(!post){
            return res.status(404).json({message: "Post not found" });
        }
        res.json(post);
    }catch(err){
        res.status(500).json({message: `Error fetching post: ${err.message}`});
    }
});

router.delete("/:id", authMiddleware, async (req,res) => {
    try{
        const post = await Post.findById(req.params.id);
        if(!post){
            return res.status(404).json({message: "Post not found."});
        }
        if(post.author.toString() !== req.user.id){
            return res.status(403).json({message: "Not Authorized."});
        }
        await Post.findByIdAndDelete(req.params.id);
        res.json({message: "Post Deleted Successfully."});
    }catch(err){
        res.status(500).json({message: `Error deleting post: ${err.message}`});
    }
});

router.put("/:id", authMiddleware, async (req,res) => {
    try{
        const post = await Post.findById(req.params.id);
        if(!post){
            return res.status(404).json({message: "Post not found."});
        }
        if(post.author.toString() !== req.user.id){
            return res.status(403).json({message: "Not authorized."});
        }
        post.title = req.body.title || post.title;
        post.content = req.body.content || post.content;

        const updatedPost = await post.save();
        res.json(updatedPost); 
        res.json({message: "Post updated Successfully."});
    }catch(err){
        res.status(500).json({message: `Error updating post: ${err.message}`});
    }
});

router.post("/:id/like", authMiddleware, async (req,res) => {
    try{
        const post = await Post.findById(req.params.id);
        if(!post){
            return res.status(404).json({message: "Post not found."});
        }
        
        const userId = req.user.id;

        if(post.likes.includes(userId)){
            post.likes = post.likes.filter(id => id.toString() !== userId);
        }else {
            post.likes.push(userId);
            post.dislikes = post.dislikes.filter((id) => id.toString() !== userId);
        }

        await post.save();
        await post.populate("author", "username")
        res.json(post);
    }catch(err){
        res.status(500).json({message: `Error liking post: ${err.message}`});
    }
});

router.post("/:id/comments", authMiddleware, async(req,res) =>{
    try{
        const post = await Post.findById(req.params.id);
        if(!post){
            return res.status(404).json({message: "Post not found."})
        }

        const newComment = {
            text: req.body.text,
            author: req.user.id,
        }
        post.comments.push(newComment);
        await post.save();

        res.status(201).json({ message: "Comment added successfully", comment: newComment});

    }catch(err){
        res.status(500).json({message: `Error adding comment: ${err.message}` });
    }
});

router.delete("/:postId/comments/:commentId", authMiddleware, async (req,res) => {
    try{
        const post = await Post.findById(req.params.postId);
        if(!post){
            return res.status(404).json({message: "Post not found."});
        }

        const comment = post.comments.id(req.params.commentId);
        if(!comment){
            return res.status(404).json({message: "Comment not found."})
        }

        if(comment.author.toString() !== req.user.id){
            return res.status(403).json({ message: "Not authorized"});
        }
        post.comments = post.comments.filter(c => c._id.toString() !== req.params.commentId);
        await post.save();

        res.status(200).json({message: "Comment deleted successfully"});

    }catch(err){
        res.status(500).json({ message: `Error deleting comment: ${err.message}`});
    }
});

router.put("/:postId/comments/:commentId", authMiddleware, async (req,res) => {
    try{
        const post = await Post.findById(req.params.postId);
        if(!post){
            return res.status(404).json({message: "Post not found."});
        }

        const comment = post.comments.id(req.params.commentId);
        if(!comment){
            return res.status(404).json({message: "Comment not found."})
        }

        if(comment.author.toString() !== req.user.id){
            return res.status(403).json({ message: "Not authorized."});
        }
        comment.text = req.body.text;
        await post.save();

        res.status(200).json({message: "Comment Updated Successfully."});

    }catch(err){
        res.status(500).json({ message: `Error deleting comment: ${err.message}`});
    }
});

router.post("/:id/dislike", authMiddleware, async (req,res) => {
    try{
        const post = await Post.findById(req.params.id);
        if(!post){
            return res.status(404).json({message: "Post not found."});
        }

        post.likes = post.likes || [];
        post.diislikes = post.dislikes || [];
        
        const userId = req.user.id;

        if (post.dislikes.includes(userId)) {
            post.dislikes = post.dislikes.filter((id) => id.toString() !== userId);
        } else {
            post.dislikes.push(userId);
            post.likes = post.likes.filter((id) => id.toString() !== userId);
        }
        await post.save();
        res.json(post);
    }catch(err){
        res.status(500).json({message: `Error disliking post: ${err.message}`});
    }
});


export default router;
