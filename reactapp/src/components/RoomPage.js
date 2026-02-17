import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { getUserFromToken } from '../utils/auth';
import "./RoomPage.css";

const RoomPage = () => {
  const { roomId } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [booking, setBooking] = useState({
    checkIn: "",
    checkOut: "",
    nights: 0,
    total: 0,
  });
  const [totalCalculated, setTotalCalculated] = useState(false);

  // Fetch room details
  useEffect(() => {
    const fetchRoom = async () => {
      try {
        const res = await axios.get(`http://localhost:8080/api/rooms/${roomId}`);
        setRoom(res.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch room details");
        setLoading(false);
      }
    };

    fetchRoom();
  }, [roomId]);

  if (loading) return <p>Loading room details...</p>;
  if (error) return <p>{error}</p>;
  if (!room) return <p>Room not found</p>;

  const amenitiesList = room.amenities
    ? room.amenities.split(",").map((a) => a.trim())
    : [];

  const handleChange = (field, value) => {
    setBooking((prev) => ({ ...prev, [field]: value }));
    setTotalCalculated(false);
  };

  const handleCalculateTotal = (e) => {
    e.preventDefault();
    if (!booking.checkIn || !booking.checkOut) {
      alert("Please select check-in and check-out dates");
      return;
    }

    const checkInDate = new Date(booking.checkIn);
    const checkOutDate = new Date(booking.checkOut);
    const nights = (checkOutDate - checkInDate) / (1000 * 60 * 60 * 24);

    if (nights <= 0) {
      alert("Check-out date must be after check-in date");
      return;
    }

    setBooking({
      ...booking,
      nights,
      total: nights * room.pricePerNight,
    });

    setTotalCalculated(true);
  };

  const handleBookNow = async () => {
    try {
      const token = localStorage.getItem('token');
      const user = getUserFromToken();
      
      if (!user) {
        alert('Please login to book a room');
        navigate('/login');
        return;
      }

      const bookingData = {
        user: { id: user.userId },
        room: { id: room.id },
        checkInDate: booking.checkIn,
        checkOutDate: booking.checkOut,
        totalPrice: booking.total,
        status: 'PENDING'
      };

      const response = await axios.post('http://localhost:8080/api/bookings', bookingData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      if (response.status === 200) {
        // Update room quantity count locally
        setRoom(prev => ({
          ...prev,
          quantity: Math.max(0, prev.quantity - 1)
        }));
        
        // Navigate to booking confirmation with booking details
        navigate("/booking-confirmation", {
          state: {
            booking: response.data,
            room: room,
            checkIn: booking.checkIn,
            checkOut: booking.checkOut,
            nights: booking.nights,
            total: booking.total
          }
        });
      }
    } catch (error) {
      console.error('Booking error:', error);
      alert('Booking failed. Please try again.');
    }
  };

  const getImageUrl = () => {
    if (room.imageUrls && room.imageUrls.length > 0) {
      return room.imageUrls[0];
    }
    const defaultImages = {
      'Standard': 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&h=500&fit=crop&auto=format&q=80',
      'Deluxe': 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800&h=500&fit=crop&auto=format&q=80',
      'Suite': 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=800&h=500&fit=crop&auto=format&q=80',
      'Economy': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=500&fit=crop&auto=format&q=80',
      'Family': 'https://images.unsplash.com/photo-1564501049412-61c2a3083791?w=800&h=500&fit=crop&auto=format&q=80'
    };
    return defaultImages[room.roomType] || defaultImages['Standard'];
  };

  return (
    <div className="room-page">
      <div className="room-header">
        <button className="back-btn" onClick={() => navigate(-1)}>
          <span className="back-icon">←</span>
          Back to Rooms
        </button>
      </div>

      <div className="room-container">
        <div className="room-image-section">
          <img 
            src={getImageUrl()}
            alt={`${room.roomType} Room`}
            className="room-main-image"
            onError={(e) => {
              e.target.src = 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&h=500&fit=crop&auto=format&q=80';
            }}
          />
          <div className="room-badge-overlay">
            <span className="room-type-badge">{room.roomType}</span>
            <span className={`availability-badge ${room.quantity > 0 ? 'available' : 'unavailable'}`}>
              {room.quantity > 0 ? `${room.quantity} Available` : 'Fully Booked'}
            </span>
          </div>
        </div>

        <div className="room-details-section">
          <div className="room-info">
            <h1 className="room-title">{room.roomType} Room</h1>
            <p className="room-description">{room.description}</p>
            
            <div className="room-specs">
              <div className="spec-item">
                <span className="spec-icon">👥</span>
                <span className="spec-text">{room.capacity} Guests</span>
              </div>
              <div className="spec-item">
                <span className="spec-icon">🛏️</span>
                <span className="spec-text">King Size Bed</span>
              </div>
              <div className="spec-item">
                <span className="spec-icon">📶</span>
                <span className="spec-text">Free WiFi</span>
              </div>
            </div>

            <div className="availability-info">
              <div className="availability-count">
                <span className="count-number">{room.quantity}</span>
                <span className="count-text">rooms available</span>
              </div>
            </div>

            <div className="amenities-section">
              <h3>Amenities</h3>
              <div className="amenities-grid">
                {amenitiesList.map((amenity, idx) => (
                  <span key={idx} className="amenity-chip">
                    {amenity}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {room.quantity > 0 && (
            <div className="booking-section">
              <div className="price-display">
                <span className="price-amount">₹{room.pricePerNight}</span>
                <span className="price-period">/night</span>
              </div>
              
              <form onSubmit={handleCalculateTotal} className="booking-form">
                <div className="date-inputs">
                  <div className="input-group">
                    <label>Check-in Date</label>
                    <input
                      type="date"
                      value={booking.checkIn}
                      onChange={(e) => handleChange("checkIn", e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                  <div className="input-group">
                    <label>Check-out Date</label>
                    <input
                      type="date"
                      value={booking.checkOut}
                      onChange={(e) => handleChange("checkOut", e.target.value)}
                      min={booking.checkIn || new Date().toISOString().split('T')[0]}
                      required
                    />
                  </div>
                </div>
                
                <button type="submit" className="calculate-btn">
                  Calculate Total
                </button>
              </form>

              {totalCalculated && (
                <div className="booking-summary">
                  <div className="summary-row">
                    <span>Nights:</span>
                    <span>{booking.nights}</span>
                  </div>
                  <div className="summary-row total">
                    <span>Total Price:</span>
                    <span>₹{booking.total}</span>
                  </div>
                  <button className="book-now-btn" onClick={handleBookNow}>
                    <span>Confirm Booking</span>
                    <span className="btn-arrow">→</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {room.quantity === 0 && (
            <div className="unavailable-section">
              <h3>Room Unavailable</h3>
              <p>This room is currently fully booked. Please check other available rooms or try different dates.</p>
              <button onClick={() => navigate('/user-dashboard')} className="browse-rooms-btn">
                Browse Other Rooms
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RoomPage;
