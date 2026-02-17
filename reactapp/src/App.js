import React, { useState } from "react";
import { Routes, Route } from "react-router-dom";
import Home from "./components/Home";
import Login from "./components/Login";
import Register from "./components/Register";
import RoomDetails from "./components/RoomDetails";
import RoomPage from "./components/RoomPage";
import BookingConfirmation from "./components/BookingConfirmation";
import AdminDashboard from "./components/AdminDashboard";
import UserDashboard from "./components/UserDashboard";

function App() {
  const [users, setUsers] = useState([]);

  const addUser = (user) => {
    setUsers([...users, user]);
  };

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login users={users} />} />
      <Route path="/register" element={<Register addUser={addUser} />} />
      <Route path="/rooms" element={<RoomDetails />} />
      <Route path="/room/:roomId" element={<RoomPage />} />
      <Route path="/booking-confirmation" element={<BookingConfirmation />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
      <Route path="/user-dashboard" element={<UserDashboard />} />
    </Routes>
  );
}

export default App;
