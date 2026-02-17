import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './AdminDashboard.css';

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [availability, setAvailability] = useState([]);

  useEffect(() => {
    fetchRooms();
    fetchBookings();
    fetchAvailability();
  }, []);

  const fetchRooms = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/rooms');
      setRooms(response.data);
    } catch (error) {
      console.error('Error fetching rooms:', error);
    }
  };

  const fetchBookings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get('http://localhost:8080/api/bookings/all-test', {
        headers: { Authorization: `Bearer ${token}` }
      });
      console.log('Admin fetched bookings:', response.data);
      setBookings(response.data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    }
  };

  const fetchAvailability = async () => {
    try {
      const response = await axios.get('http://localhost:8080/api/room-availability/available/today');
      setAvailability(response.data);
    } catch (error) {
      console.error('Error fetching availability:', error);
    }
  };

  const resetAvailability = async () => {
    try {
      const token = localStorage.getItem('token');
      await axios.post('http://localhost:8080/api/room-availability/reset/today', {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchAvailability();
      alert('Availability reset successfully!');
    } catch (error) {
      console.error('Error resetting availability:', error);
    }
  };

  const confirmBooking = async (bookingId) => {
    try {
      const token = localStorage.getItem('token');
      
      // Find the booking to get room details
      const booking = bookings.find(b => b.id === bookingId);
      if (!booking) return;
      
      // Confirm the booking
      await axios.put(`http://localhost:8080/api/bookings/${bookingId}/status?status=CONFIRMED`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Reduce room availability by 1 using the reduce endpoint
      await axios.post(`http://localhost:8080/api/room-availability/reduce/${booking.room.id}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      fetchBookings();
      fetchAvailability();
      fetchRooms();
    } catch (error) {
      console.error('Error confirming booking:', error);
    }
  };

  const cancelBooking = async (bookingId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`http://localhost:8080/api/bookings/${bookingId}/status?status=CANCELED`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBookings();
      fetchAvailability();
    } catch (error) {
      console.error('Error canceling booking:', error);
    }
  };

  return (
    <div className="admin-dashboard">
      <div className="admin-header">
        <div className="header-content">
          <h1>🏨 Admin Dashboard</h1>
          <p>Manage your hotel operations efficiently</p>
        </div>
        <div className="header-actions">
          <button onClick={() => navigate('/')} className="btn-secondary">Home</button>
          <button onClick={() => { localStorage.clear(); navigate('/login'); }} className="btn-logout">Logout</button>
        </div>
      </div>
      
      <div className="admin-content">
        <div className="stats-grid">
          <div className="stat-card rooms">
            <div className="stat-icon">🏠</div>
            <div className="stat-info">
              <h3>Total Rooms</h3>
              <p className="stat-number">{rooms.length}</p>
              <span className="stat-label">Active Properties</span>
            </div>
          </div>
          <div className="stat-card bookings">
            <div className="stat-icon">📋</div>
            <div className="stat-info">
              <h3>Total Bookings</h3>
              <p className="stat-number">{bookings.length}</p>
              <span className="stat-label">All Time</span>
            </div>
          </div>
          <div className="stat-card available">
            <div className="stat-icon">✅</div>
            <div className="stat-info">
              <h3>Available Today</h3>
              <p className="stat-number">{availability.reduce((sum, item) => sum + item.availableRooms, 0)}</p>
              <span className="stat-label">Ready to Book</span>
            </div>
          </div>
          <div className="stat-card revenue">
            <div className="stat-icon">💰</div>
            <div className="stat-info">
              <h3>Revenue</h3>
              <p className="stat-number">₹{bookings.reduce((sum, b) => sum + (b.totalPrice || 0), 0).toLocaleString()}</p>
              <span className="stat-label">Total Earnings</span>
            </div>
          </div>
        </div>

        <div className="admin-actions">
          <button onClick={resetAvailability} className="btn-reset">
            <span className="btn-icon">🔄</span>
            Reset Today's Availability
          </button>
        </div>

        <div className="admin-tables">
          <div className="table-card">
            <div className="table-header">
              <h3>📊 Room Availability Today</h3>
              <span className="table-subtitle">Current availability status</span>
            </div>
            <div className="table-container">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Room Type</th>
                    <th>Available Rooms</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {availability.map((item, index) => (
                    <tr key={index}>
                      <td>
                        <div className="room-type">
                          <span className="type-name">{item.roomType}</span>
                        </div>
                      </td>
                      <td>
                        <span className="availability-count">{item.availableRooms}</span>
                      </td>
                      <td>
                        <span className={`status-badge ${item.availableRooms > 0 ? 'available' : 'full'}`}>
                          {item.availableRooms > 0 ? 'Available' : 'Full'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="table-card">
            <div className="table-header">
              <h3>📝 Recent Bookings</h3>
              <span className="table-subtitle">Latest reservation activity</span>
            </div>
            <div className="table-container">
              <table className="modern-table">
                <thead>
                  <tr>
                    <th>Booking ID</th>
                    <th>Guest</th>
                    <th>Room</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((booking) => (
                    <tr key={booking.id}>
                      <td>
                        <span className="booking-id">#{booking.id}</span>
                      </td>
                      <td>
                        <div className="guest-info">
                          <span className="guest-email">{booking.user?.email || 'N/A'}</span>
                        </div>
                      </td>
                      <td>
                        <span className="room-number">{booking.room?.roomNumber || 'N/A'}</span>
                      </td>
                      <td>
                        <span className={`status-badge ${booking.status?.toLowerCase()}`}>
                          {booking.status}
                        </span>
                      </td>
                      <td>
                        {booking.status === 'PENDING' && (
                          <div className="action-buttons">
                            <button 
                              onClick={() => confirmBooking(booking.id)}
                              className="btn-confirm-small"
                            >
                              Confirm
                            </button>
                            <button 
                              onClick={() => cancelBooking(booking.id)}
                              className="btn-cancel-small"
                            >
                              Cancel
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;