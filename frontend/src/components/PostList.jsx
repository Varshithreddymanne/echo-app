import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import CommentBox from "./CommentBox";
import "./PostList.css";
import background from "../assets/background.jpg"
import { AiFillDislike, AiFillLike } from "react-icons/ai";

export default function PostList() {
    const [ posts, setPosts ] = useState([]);
    const [ loading, setLoading ] = useState(true);
    const [ error, setError ] = useState("");
    const navigate = useNavigate(); 
    const API_URL = process.env.NODE_ENV === "production" ? process.env.REACT_APP_API_URL : "http://localhost:5000";
    const token = localStorage.getItem("token");
    useEffect( () => {
        const fetchPosts = async () => {
            const token = localStorage.getItem("token");
            try{
                const res = await fetch(`${API_URL}/api/posts`,{
                    method: "GET",  
                    headers:{
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}` 
                    }
                });
                const data = await res.json();
                console.log("Fetched posts:", data.map(p => ({ title: p.title, createdAt: p.createdAt })));
                if(!res.ok){ 
                    throw new Error(data.message || "Failed to fetch posts.");
                }
                console.log("fetch posts:",data);
                const sortedPosts = data.sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt).getTime());
                setPosts(sortedPosts);
            }catch(err){
                setError(err.message);
            }finally{
                setLoading(false);
            }
        };
        fetchPosts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const handleLikeDislike = async (postId, type) => {
        console.log("handleLikeDislike called with:", postId, type);
        try {
            const res = await fetch(`${API_URL}/api/posts/${postId}/${type}`, {
                method: "POST",
                headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
                },
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Action failed.");
        setPosts((prev) =>
            prev.map((post) => (post._id === postId ? data : post))
        );
        } catch (err) {
        console.error(err.message);
        }
    };
    if(loading) return <p className="text-center mt-4">Loading posts...</p>;
    if(error) return <p className="text-center mt-4 text-danger">Error: {error}</p>;
    
    return (
    <div className="container my-4" style={{backgroundImage: `url(${background})`, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: '100vh', padding: '2rem'}}>
        <div className="text-center mb-4">
            <button className="post-btn" onClick={() => navigate("/post")}>Create New Post</button>
        </div>  
        <div className="d-flex flex-wrap justify-content-center gap-4">
            {posts.map((post) => {
                const authorName = post.author?.username || "Unknown";
                const likesCount = Array.isArray(post.likes) ? post.likes.length : 0;
                const dislikesCount = Array.isArray(post.dislikes)? post.dislikes.length: 0;
                return (
                    <div key={post._id} className=" card custom-card shadow-sm p-3">
                            <div className="card-body d-flex flex-column" >
                                <h4 className="card-title">{post.title || "Untitled"}</h4>
                                <div className="card-text mb-2" dangerouslySetInnerHTML={{ __html: post.content || "" }}/>
                                <p className="text-muted mb-2">By: {authorName}</p>
                                <div className="mb-2 d-flex align-items-center gap-2">
                                    <button className="btn btn-success btn-sm me-2" onClick={() => {console.log("Like clicked for:", post._id, post.title); handleLikeDislike(post._id, "like")}}><AiFillLike/></button><span className="badge bg-success me-3">{likesCount}</span>
                                    <button className="btn btn-danger btn-sm me-2" onClick={() => {console.log("disLike clicked for:", post._id, post.title); handleLikeDislike(post._id, "dislike")}}><AiFillDislike/></button><span className="badge bg-danger">{dislikesCount}</span>
                                </div>
                                <div className="mt-2">
                                    <p className="fw-semibold text-secondary mb-1">Comments:</p> 
                                    {post.comments && post.comments.length > 0 ? (post.comments.map((c) => (
                                        <div key={c._id} className="mb-1"> <span className="fw-bold">{c.author.username || "Unknown"}:</span> {c.text}</div>))) : (<p className="text-muted">No comments yet.</p>)}
                                    {token && <CommentBox postId={post._id} token={token} />}
                                </div>
                            </div>
                    </div>
                );
            })}
        </div>
    </div>
  );
}   