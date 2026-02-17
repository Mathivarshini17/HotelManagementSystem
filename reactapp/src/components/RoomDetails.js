import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "./RoomDetails.css";

// Format amenities into readable array
const formatAmenities = (amenities) => {
  if (!amenities) return [];
  const mapping = {
    wifi: "WiFi",
    ac: "AC",
    tv: "TV",
    breakfastIncluded: "Breakfast Included",
    miniBar: "Mini Bar",
    coffeeMaker: "Coffee Maker",
    sofaBed: "Sofa Bed",
  };

  return amenities
    .split(",")
    .map((key) => mapping[key.trim()] || key.trim());
};

const RoomDetails = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchRooms = async () => {
      try {
        const response = await axios.get("http://localhost:8080/api/rooms");
        setRooms(response.data);
        setLoading(false);
      } catch (err) {
        console.error(err);
        setError("Failed to fetch rooms");
        setLoading(false);
      }
    };
    fetchRooms();
  }, []);

  if (loading) return <p>Loading rooms...</p>;
  if (error) return <p>{error}</p>;

  return (
    <div className="room-container">
       
      {rooms.map((room) => {
        const roomClass = room.roomType.toLowerCase();
        const amenitiesList = formatAmenities(room.amenities);

        return (
          <div key={room.id} className={`room-card ${roomClass}`}>
            <div className="room-content">
              <h3>{room.roomType} Room</h3>
              <p>{room.description}</p>
              <p>
                <b>Capacity:</b> {room.capacity} | <b>₹{room.pricePerNight}</b> / night
              </p>
              
              <div className="amenities">
                <b>Amenities:</b>
                {amenitiesList.map((amenity, idx) => (
                  <span key={idx} className="amenity-item">{amenity}</span>
                ))}
              </div>

              <p>
                <b>Available Today:</b>{" "}
                {room.availableToday > 0 ? room.availableToday : "No rooms available"}
              </p>

              <button
                onClick={() => navigate(`/room/${room.id}`)}
                className="view-details-button"
                disabled={room.availableToday === 0}
              >
                View Details
              </button>
            </div>
          </div>
        );
      })}
    </div>

  );
};

export default RoomDetails;
