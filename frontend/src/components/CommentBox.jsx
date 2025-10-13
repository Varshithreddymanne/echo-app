import { useState } from "react";

export default function CommentBox({ postId, token, setPosts }){
    const [commentText, setCommentText] = useState("");
    const[ loading, setLoading] = useState(false);
    const[ error, setError ] = useState("");
    const handlesubmit = async (e) => {
        e.preventDefault();
        if(!commentText.trim()) {
            return;
        }
        setLoading(true);
        setError("");
        try{
            const res = await fetch(`http://localhost:5000/api/posts/${postId}/comments`,{
                method: "POST",
                headers: {
                    "content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },
                body: JSON.stringify({text: commentText})
            });
            if(!res.ok) {
                throw new Error("Failed to add comment");
            }
            setCommentText("");
        }catch(err){
            console.log(error);
            setError(err.message);
        }finally{
            setLoading(false);
        }
    };

    return (
        <form onSubmit={handlesubmit} style={{marginTop: "10px" }}>
            <input type="text" placeholder="Write a Comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} style={{width: "130px", padding: "5px"}}/>
            <button type="submit" disabled={loading} style={{marginLeft: "5px"}}>
                {loading ? "Posting...": "Post"}
            </button>
            {error && <p style={{color: "red"}}>{error}</p>}
        </form>
    );
}