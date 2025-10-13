import { Navigate,BrowserRouter as Router, Routes, Route } from "react-router-dom";
import Login from "./components/Login";
import PostList from "./components/PostList";
import Register from "./components/Register";
import Post from "./components/Post";
import "./App.css";

function App() {
  return (
    <Router>
      <div className="App">
        <header className="app-header">
          <h1 className="app-logo">ECHO</h1>
        </header>
        <Routes>
          <Route path="/" element= {<Navigate to= "/login" />}/>
          <Route path="/login" element={<Login />}/>
          <Route path="/posts" element={<PostList />}/>
          <Route path="/register" element={<Register/>}/>
          <Route path="/post" element={<Post />}/> 
        </Routes>
      </div>
    </Router>  
  );
}

export default App;
