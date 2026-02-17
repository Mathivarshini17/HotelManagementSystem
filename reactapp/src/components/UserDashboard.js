import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { getUserFromToken } from '../utils/auth';
import './UserDashboard.css';

const UserDashboard = () => {
  const [rooms, setRooms] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      navigate('/login');
      return;
    }
    fetchRooms();
    fetchMyBookings();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/rooms');
      console.log('Room data from backend:', response.data);
      setRooms(response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const fetchMyBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const user = getUserFromToken();
      if (!user) {
        setMyBookings([]);
        return;
      }
      const response = await axios.get(`http://localhost:8080/api/bookings/my?userId=${user.userId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      // Filter to show only confirmed bookings
      const confirmedBookings = response.data.filter(booking => booking.status === 'CONFIRMED');
      setMyBookings(confirmedBookings);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setMyBookings([]);
    }
  };

  const handleRoomSelect = (roomId) => {
    navigate(`/room/${roomId}`);
  };



  return (
    <div className="user-dashboard">
      <div className="dashboard-header">
        <div className="header-content">
          <h1>Welcome to DreamStay</h1>
          <p>Discover comfort and luxury at its finest</p>
        </div>
        <div className="header-actions">
          <button onClick={() => navigate('/')} className="btn-secondary">Home</button>
          <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="btn-logout">Logout</button>
        </div>
      </div>
      
      <div className="dashboard-content">
        <div className="dashboard-section">
          <div className="section-header">
            <h2>🏨 Available Rooms</h2>
            <p>Choose from our premium collection</p>
          </div>
          <div className="rooms-grid">
            {rooms.map((room) => {


              const quantity = room.quantity || 0;
              return (
                <div key={room.id} className={`room-card ${room.roomType.toLowerCase()}`}>
                  <div className="room-image-container">
                    <div className="room-overlay">
                      <span className="room-type-badge">{room.roomType}</span>
                      <div className="availability-badge">
                        <span className={`status ${quantity > 0 ? 'available' : 'unavailable'}`}>
                          {quantity > 0 ? `${quantity} Available` : 'Fully Booked'}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="room-content">
                    <div className="room-header">
                      <h3 className="room-title">{room.roomType} Room</h3>
                      <div className="room-price">
                        <span className="currency">₹</span>
                        <span className="amount">{room.pricePerNight}</span>
                        <span className="period">/night</span>
                      </div>
                    </div>
                    
                    <p className="room-description">{room.description}</p>
                    
                    <div className="room-features">
                      <div className="feature">
                        <span className="feature-icon">👥</span>
                        <span className="feature-text">{room.capacity} Guests</span>
                      </div>
                      <div className="feature">
                        <span className="feature-icon">🛏️</span>
                        <span className="feature-text">King Bed</span>
                      </div>
                      <div className="feature">
                        <span className="feature-icon">📶</span>
                        <span className="feature-text">Free WiFi</span>
                      </div>
                    </div>
                    
                    <div className="room-amenities">
                      {room.amenities && room.amenities.split(',').slice(0, 4).map((amenity, idx) => {
                        const amenityMap = {
                          'wifi': 'WiFi',
                          'ac': 'AC',
                          'tv': 'TV',
                          'breakfastIncluded': 'Breakfast',
                          'miniBar': 'Mini Bar',
                          'coffeeMaker': 'Coffee',
                          'sofaBed': 'Sofa Bed'
                        };
                        const displayName = amenityMap[amenity.trim()] || amenity.trim();
                        return (
                          <span key={idx} className="amenity-chip">{displayName}</span>
                        );
                      })}
                    </div>
                    
                    <button 
                      onClick={() => handleRoomSelect(room.id)}
                      className={`btn-book-room ${!quantity ? 'disabled' : ''}`}
                      disabled={!quantity}
                    >
                      <span className="btn-text">
                        {quantity ? 'Book Now' : 'Fully Booked'}
                      </span>
                      {quantity > 0 && <span className="btn-arrow">→</span>}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2>📋 My Reservations</h2>
            <p>Track your bookings and stays</p>
          </div>
          {myBookings.length > 0 ? (
            <div className="bookings-grid">
              {myBookings.map((booking) => (
                <div key={booking.id} className="booking-card">
                  <div className="booking-header">
                    <h4>Booking #{booking.id}</h4>
                    <span className={`status-badge ${booking.status?.toLowerCase()}`}>
                      {booking.status}
                    </span>
                  </div>
                  <div className="booking-details">
                    <div className="detail-row">
                      <span className="label">Room:</span>
                      <span>{booking.room?.roomType} - {booking.room?.roomNumber}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Check-in:</span>
                      <span>{booking.checkInDate}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Check-out:</span>
                      <span>{booking.checkOutDate}</span>
                    </div>
                    <div className="detail-row total">
                      <span className="label">Total:</span>
                      <span className="amount">₹{booking.totalPrice}</span>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">🏨</div>
              <h3>No reservations yet</h3>
              <p>Book your first room to get started on your journey!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default UserDashboard;