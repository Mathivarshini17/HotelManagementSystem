import React from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* Hero Section */}
      <div className="hero">
        <div className="overlay">
          <h1 className="title">Welcome to DreamStay Hotels</h1>
          <p className="subtitle">
            Experience comfort and luxury at affordable prices.
          </p>

          <div className="buttons">
            <button onClick={() => navigate("/login")} className="btn primary">
              Login
            </button>
            <button
              onClick={() => navigate("/register")}
              className="btn secondary"
            >
              Register
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
