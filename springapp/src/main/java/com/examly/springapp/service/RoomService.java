package com.examly.springapp.service;

import org.springframework.stereotype.Service;

import com.examly.springapp.model.Room;
import com.examly.springapp.model.RoomAvailability;
import com.examly.springapp.repository.RoomRepository;
import com.examly.springapp.repository.RoomAvailabilityRepository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class RoomService {

    private final RoomRepository roomRepository;
    private final RoomAvailabilityRepository availabilityRepository;

    public RoomService(RoomRepository roomRepository, RoomAvailabilityRepository availabilityRepository) {
        this.roomRepository = roomRepository;
        this.availabilityRepository = availabilityRepository;
    }

    public Room saveRoom(Room room) {
        return roomRepository.save(room);
    }

    public List<Room> getAllRooms() {
        List<Room> rooms = roomRepository.findAll();
        LocalDate today = LocalDate.now();
        System.out.println("Getting all rooms for date: " + today);
        
        for (Room room : rooms) {
            RoomAvailability availability = availabilityRepository.findFirstByRoomIdAndDate(room.getId(), today);
            
            if (availability != null) {
                System.out.println("Room " + room.getId() + " (" + room.getRoomType() + ") has availability record with quantity: " + availability.getQuantity());
                room.setQuantity(availability.getQuantity());
            } else {
                int defaultQty = getDefaultQuantity(room.getRoomType());
                System.out.println("Room " + room.getId() + " (" + room.getRoomType() + ") has no availability record, using default: " + defaultQty);
                room.setQuantity(defaultQty);
            }
        }
        return rooms;
    }
    
    private int getDefaultQuantity(String roomType) {
        return switch (roomType) {
            case "Standard" -> 3;
            case "Deluxe" -> 4;
            case "Suite" -> 5;
            case "Economy" -> 3;
            case "Family" -> 4;
            default -> 0;
        };
    }

    public Optional<Room> getRoomById(Long id) {
        return roomRepository.findById(id);
    }

    public Optional<Room> getRoomByNumber(String roomNumber) {
        return roomRepository.findByRoomNumber(roomNumber);
    }

    public void deleteRoom(Long id) {
        roomRepository.deleteById(id);
    }
}
