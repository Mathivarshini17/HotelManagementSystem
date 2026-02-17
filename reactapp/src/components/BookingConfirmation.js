import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import "./BookingConfirmation.css";

const BookingConfirmation = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const bookingData = location.state;

  if (!bookingData) {
    return (
      <div className="confirmation-container">
        <div className="confirmation-box">
          <h2>No booking data found</h2>
          <button onClick={() => navigate("/user-dashboard")}>Go to Dashboard</button>
        </div>
      </div>
    );
  }

  const { booking, room, checkIn, checkOut, nights, total } = bookingData;

  return (
    <div className="confirmation-container">
      <div className="confirmation-box">
        <div className="tick-mark">✔️</div>
        <h2>Booking Confirmed!</h2>
        <p className="success-message">Your reservation has been successfully confirmed.</p>
        
        <div className="booking-details">
          <h3>Booking Details</h3>
          <div className="detail-grid">
            <div className="detail-row">
              <span className="label">Booking ID:</span>
              <span className="value">#{booking?.id || 'N/A'}</span>
            </div>
            <div className="detail-row">
              <span className="label">Room Type:</span>
              <span className="value">{room?.roomType} Room</span>
            </div>
            <div className="detail-row">
              <span className="label">Check-in:</span>
              <span className="value">{new Date(checkIn).toLocaleDateString()}</span>
            </div>
            <div className="detail-row">
              <span className="label">Check-out:</span>
              <span className="value">{new Date(checkOut).toLocaleDateString()}</span>
            </div>
            <div className="detail-row">
              <span className="label">Nights:</span>
              <span className="value">{nights}</span>
            </div>
            <div className="detail-row total">
              <span className="label">Total Amount:</span>
              <span className="value">₹{total}</span>
            </div>
          </div>
        </div>
        
        <div className="confirmation-actions">
          <button onClick={() => navigate("/user-dashboard")} className="btn-primary">
            View My Bookings
          </button>
          <button onClick={() => navigate("/user-dashboard")} className="btn-secondary">
            Book Another Room
          </button>
        </div>
      </div>
    </div>
  );
};

export default BookingConfirmation;
