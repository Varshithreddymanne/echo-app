import './Login.css';
import { useState } from "react";
import { useNavigate } from 'react-router-dom';


export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const API_URL = process.env.NODE_ENV === "production" ? process.env.REACT_APP_API_URL : "http://localhost:5000";
    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!email.trim() || !password.trim()){
            console.log(error.message);
            setError("Email or Password are required");
            return;
        }
        setLoading(true);
        setError("");
        try{
            const res =  await fetch(`${API_URL}/api/users/login`, { 
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ email, password })
            })
            console.log({email, password})
            const data = await res.json();
            if(!res.ok){
                setError(data.message || "Login Failed");
                setLoading(false);
                return;
            }
            localStorage.setItem("token", data.token);
            navigate("/posts");
        }catch(err){
            setError("Something went wrong. Please try again");
            console.log(err);
        }finally{
            setLoading(false);
        }
    };

    return(
        <div className="login-container">
            <form className="login-form" onSubmit={handleSubmit}>
                <h2 className="logo">ECHO</h2>
                <input type="email" placeholder="Email" value={email} onChange={(e) => {setEmail(e.target.value); setError("");  }} />
                <div className='password-wrapper'>
                <input type={showPassword ? "text" : "password"}  placeholder="Password" value={password} onChange={(e) => {setPassword(e.target.value); setError("");}} />
                <button type="button" className='show-password-btn' onClick={() => setShowPassword(!showPassword)}>{ showPassword ? "Hide" : "Show" }</button>
                </div>
                <button type="submit" disabled = {loading}>{loading ? "Logging in...": "Login"}</button>
                <button type="button" className='register-btn' onClick={() => navigate("/register")}>Register</button>
                {error && <p style = {{color: "red"}}>{error}</p>}
            </form>
        </div>
    )
}