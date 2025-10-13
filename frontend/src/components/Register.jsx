import './Register.css';
import { useState } from "react";
import { useNavigate } from 'react-router-dom';


export default function Register() {
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const navigate = useNavigate();
    const API_URL = process.env.NODE_ENV === "production" ? process.env.REACT_APP_API_URL : "http://localhost:5000";
    const handleSubmit = async (e) => {
        e.preventDefault();
        if(!username.trim() || !email.trim() || !password.trim()){
            console.log(error.message);
            setError("Username, Email or Password are required");
            return;
        }
        setLoading(true);
        setError("");
        try{
            const res =  await fetch(`${API_URL}/api/users/register`, { 
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ username, email, password })
            })
            const data = await res.json();
            console.log(data);
            if(!res.ok){
                setError(data.message || "Registration Failed");
                setLoading(false);
                return;
            }
            navigate("/login");
        }catch(err){
            setError("Something went wrong. Please try again");
            console.log(err);
        }finally{
            setLoading(false);
        }
    };

    return(
        <div className="register-container">
            <form className="register-form" onSubmit={handleSubmit}>
                <h2 className="logo">ECHO</h2>
                <input type="username" placeholder='Username' value={username} onChange={(e) => {setUsername(e.target.value); setError("");}} />
                <input type="email" placeholder="Email" value={email} onChange={(e) => {setEmail(e.target.value); setError("");}} />
                <div className='password-wrapper'>
                <input type={showPassword ? "text" : "password"}  placeholder="Password" value={password} onChange={(e) => {setPassword(e.target.value); setError("");}} />
                <button type="button" className='show-password-btn' onClick={() => setShowPassword(!showPassword)}>{ showPassword ? "Hide" : "Show" }</button>
                </div>
                <button type="submit" disabled = {loading}>{loading ? "Registering...": "Register"}</button>
                <button type="button" className='login-btn' onClick={() => navigate("/login")}>Login</button>
                {error && <p style = {{color: "red"}}>{error}</p>}
            </form>
        </div>
    )
}