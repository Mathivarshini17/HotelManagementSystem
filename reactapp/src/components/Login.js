import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [userType, setUserType] = useState('user');
  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    const tryLogin = async (endpoint) => {
      return await axios.post(`http://localhost:8080${endpoint}`, formData);
    };

    try {
      let response;
      
      // Try user login first, then admin login
      try {
        response = await tryLogin('/api/auth/login/user');
      } catch (userError) {
        try {
          response = await tryLogin('/api/auth/login/admin');
        } catch (adminError) {
          throw userError; // Throw the first error
        }
      }

      if (response && response.data.token && response.data.token.startsWith("eyJ")) {
        localStorage.setItem("token", response.data.token);
        
        // Decode token to get actual user role
        const payload = JSON.parse(atob(response.data.token.split('.')[1]));
        const actualRole = payload.role;
        
        localStorage.setItem("userType", actualRole.toLowerCase());
        setMessage("Login successful!");

        setTimeout(() => {
          if (actualRole === 'ADMIN') {
            navigate("/admin-dashboard");
          } else {
            navigate("/user-dashboard");
          }
        }, 500);
      } else {
        setMessage("Login failed. Please check your credentials.");
      }
    } catch (error) {
      console.error(error);
      if (error.response && error.response.data) {
        setMessage(
          `Error: ${error.response.data || "Invalid credentials"}`
        );
      } else {
        setMessage("Error logging in. Please try again.");
      }
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <h2>Login</h2>
        
        <div className="user-type-selector">
          <button 
            type="button"
            className={userType === 'user' ? 'active' : ''}
            onClick={() => setUserType('user')}
          >
            User Login
          </button>
          <button 
            type="button"
            className={userType === 'admin' ? 'active' : ''}
            onClick={() => setUserType('admin')}
          >
            Admin Login
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <label>Email:</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <label>Password:</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button type="submit">Login</button>
        </form>

        {message && (
          <p
            style={{
              marginTop: "10px",
              color: message.toLowerCase().includes("success")
                ? "lightgreen"
                : "red",
              textAlign: "center",
            }}
          >
            {message}
          </p>
        )}
      </div>
    </div>
  );
};

export default Login;
