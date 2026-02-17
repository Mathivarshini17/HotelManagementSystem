import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./Register.css";

const Register = ({ existingUser = null, token = null }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    id: existingUser?.id || "",
    name: existingUser?.name || "",
    email: existingUser?.email || "",
    password: "", // never prefill password
    phoneNumber: existingUser?.phoneNumber || "",
    role: existingUser?.role || "GUEST",
  });

  const [message, setMessage] = useState("");

  const handleChange = (e) =>
    setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      let response;

      if (existingUser && token) {
        // Partial update for existing user
        const updatedData = {};
        if (formData.name) updatedData.name = formData.name;
        if (formData.email) updatedData.email = formData.email;
        if (formData.password) updatedData.password = formData.password;
        if (formData.phoneNumber) updatedData.phoneNumber = formData.phoneNumber;
        if (formData.role) updatedData.role = formData.role;

        response = await axios.put(
          `http://localhost:8080/api/auth/update/${formData.id}`,
          updatedData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setMessage(response.data.token || "User updated successfully");

      } else {
        // New user registration
        response = await axios.post(
          "http://localhost:8080/api/auth/register",
          formData
        );

        if (response.data.token && response.data.token.startsWith("eyJ")) {
          setMessage("Registration successful!");
          setTimeout(() => navigate("/login"), 1000);
        } else {
          setMessage("Registration failed. Please try again.");
        }
      }
    } catch (error) {
      console.error(error);
      if (error.response && error.response.data) {
        setMessage(`Error: ${error.response.data.message || "Check details"}`);
      } else {
        setMessage("Error submitting form. Please check your details.");
      }
    }
  };

  return (
     <div className="register-page">
    <div className="register-container">
      <h2>{existingUser ? "Update User" : "Sign Up"}</h2>
      <form onSubmit={handleSubmit}>
        {existingUser && (
          <label>User ID: {formData.id}</label>
        )}

        <label>Name:</label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
        />

        <label>Email:</label>
        <input
          type="email"
          name="email"
          value={formData.email}
          onChange={handleChange}
        />

        <label>Password:</label>
        <input
          type="password"
          name="password"
          value={formData.password}
          onChange={handleChange}
          placeholder={existingUser ? "Leave blank to keep current" : ""}
        />

        <label>Phone Number:</label>
        <input
          type="text"
          name="phoneNumber"
          value={formData.phoneNumber}
          onChange={handleChange}
        />

        <label>Role:</label>
        <select name="role" value={formData.role} onChange={handleChange}>
          <option value="GUEST">Guest</option>
          <option value="ADMIN">Admin</option>
        </select>

        <button type="submit">{existingUser ? "Update" : "Register"}</button>
      </form>

      {message && (
        <p
          style={{
            marginTop: "10px",
            color: message.toLowerCase().includes("success") ? "green" : "red",
          }}
        >
          {message}
        </p>
      )}
    </div>
  </div>
  );
};

export default Register;
