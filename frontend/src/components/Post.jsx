import { useState } from "react";
import { useNavigate } from "react-router-dom";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import background from "../assets/background.jpg"
import "./Post.css";

export default function Post(){
    const [title, setTitle] = useState("");
    const [content, setContent] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const API_URL = process.env.NODE_ENV === "production" ? process.env.REACT_APP_API_URL : "http://localhost:5000";
    const handleSubmit = async (e) =>{
        e.preventDefault();
        if(!title.trim() || !content.trim() ){
            setError("Title and Content are required")
            return;
        }
        setLoading(true);
        setError("");
        try{
            const token = localStorage.getItem("token");
            const res = await fetch(`${API_URL}/api/posts`,{
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({ title, content }),
            })
            const data = await res.json();
            if(!res.ok){
                throw new Error(data.message || "Failed to Post.")
            }
            navigate("/posts");
        }catch(err){
            setError(err.message);
        }finally{
            setLoading(false);
        }
    };

    return( 
        <div className="post-container" style={{backgroundImage: `url(${background})`, backgroundSize: 'cover', backgroundPosition: 'center', minHeight: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'flex-start', paddingTop: '4rem', paddingBottom: '4rem', paddingLeft: '2rem', paddingRight: '2rem'}}>
        <form className="post-form"  onSubmit={handleSubmit} style={{
                    backgroundColor: "rgba(253, 245, 230)", padding: "2rem", borderRadius: "10px", boxShadow: "0 4px 12px rgba(0,0,0,0.1)", width: "100%", maxWidth: "700px"}}>
            <h2 className="title">Create Post</h2>
            <input className="title-input" type="text" placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)}/>
            <div className="rte-wrapper">
                <ReactQuill className="rte" theme="snow" value={content} onChange={setContent} placeholder="Create your post..."/>
            </div>
            <button className="submit-btn" type="submit" disabled={loading}>{loading ? "Posting..." : "Post"}</button>
            {error && <p className="post-error">{error}</p>}
        </form>
        </div>
    );
}

