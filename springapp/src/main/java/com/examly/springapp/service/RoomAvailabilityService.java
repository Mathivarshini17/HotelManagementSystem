package com.examly.springapp.service;

import com.examly.springapp.model.Room;
import com.examly.springapp.model.RoomAvailability;
import com.examly.springapp.repository.RoomAvailabilityRepository;
import com.examly.springapp.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class RoomAvailabilityService {

    private final RoomAvailabilityRepository repository;
    private final RoomRepository roomRepository;

    public RoomAvailabilityService(RoomAvailabilityRepository repository, RoomRepository roomRepository) {
        this.repository = repository;
        this.roomRepository = roomRepository;
    }

    // Save or update availability
    public RoomAvailability save(RoomAvailability roomAvailability) {
        if (roomAvailability == null || roomAvailability.getRoom() == null || roomAvailability.getDate() == null) {
            throw new IllegalArgumentException("Room, Room ID, and Date are required");
        }

        // Fetch full Room if only ID is given
        if (roomAvailability.getRoom().getRoomNumber() == null) {
            Room completeRoom = roomRepository.findById(roomAvailability.getRoom().getId())
                    .orElseThrow(() -> new IllegalArgumentException("Room not found with ID: " + roomAvailability.getRoom().getId()));
            roomAvailability.setRoom(completeRoom);
        }

        // Check if record already exists for this room and date
        RoomAvailability existing = repository.findFirstByRoomIdAndDate(
                roomAvailability.getRoom().getId(),
                roomAvailability.getDate()
        );

        if (existing != null) {
            // Update with given quantity (or keep old if null)
            if (roomAvailability.getQuantity() != null) {
                existing.setQuantity(roomAvailability.getQuantity());
            }
            existing.setIsAvailable(existing.getQuantity() > 0);
            return repository.save(existing);
        } else {
            // Set default quantity if none given
            if (roomAvailability.getQuantity() == null) {
                int defaultQty = getAvailableCountForRoomType(roomAvailability.getRoom().getRoomType());
                roomAvailability.setQuantity(defaultQty);
            }
            roomAvailability.setIsAvailable(roomAvailability.getQuantity() > 0);
            return repository.save(roomAvailability);
        }
    }

    public List<RoomAvailability> getAll() {
        return repository.findAll();
    }

    public Optional<RoomAvailability> getById(Long id) {
        return repository.findById(id);
    }

    public List<RoomAvailability> getByRoom(Long roomId) {
        return repository.findByRoomId(roomId);
    }

    public List<RoomAvailability> getByDate(LocalDate date) {
        return repository.findByDate(date);
    }

    public void delete(Long id) {
        repository.deleteById(id);
    }

    public List<RoomAvailability> getAvailableFromToday() {
        return repository.findByIsAvailableAndDateGreaterThanEqual(true, LocalDate.now());
    }

    // ✅ Decrease or increase room quantity
    public void adjustRoomQuantity(Long roomId, LocalDate date, int change) {
        System.out.println("Adjusting room quantity - Room ID: " + roomId + ", Date: " + date + ", Change: " + change);
        
        RoomAvailability existing = repository.findFirstByRoomIdAndDate(roomId, date);

        if (existing == null) {
            // Create with default if not found
            Room room = roomRepository.findById(roomId)
                    .orElseThrow(() -> new RuntimeException("Room not found"));

            int defaultQty = getAvailableCountForRoomType(room.getRoomType());
            System.out.println("Creating new availability record with default quantity: " + defaultQty);

            existing = RoomAvailability.builder()
                    .room(room)
                    .date(date)
                    .quantity(defaultQty)
                    .isAvailable(defaultQty > 0)
                    .build();
        }

        int oldQuantity = existing.getQuantity();
        int newQuantity = existing.getQuantity() + change;
        existing.setQuantity(Math.max(newQuantity, 0));
        existing.setIsAvailable(existing.getQuantity() > 0);
        
        System.out.println("Updated quantity from " + oldQuantity + " to " + existing.getQuantity());

        repository.save(existing);
    }

    // ✅ Fixed starting quantities
    private int getAvailableCountForRoomType(String roomType) {
        return switch (roomType) {
            case "Standard" -> 3;
            case "Deluxe" -> 4;
            case "Suite" -> 5;
            case "Economy" -> 3;
            case "Family" -> 4;
            default -> 0;
        };
    }

    // Delete a record by ID
    public void deleteById(Long id) {
        if (repository.existsById(id)) {
            repository.deleteById(id);
        } else {
            throw new RuntimeException("RoomAvailability with id " + id + " not found.");
        }
    }

    // Delete all records (optional)
    public void deleteAll() {
        repository.deleteAll();
    }
    
    // Reset today's availability to default values
    public void resetTodayAvailability() {
        LocalDate today = LocalDate.now();
        List<Room> allRooms = roomRepository.findAll();
        
        for (Room room : allRooms) {
            RoomAvailability existing = repository.findFirstByRoomIdAndDate(room.getId(), today);
            int defaultQty = getAvailableCountForRoomType(room.getRoomType());
            
            if (existing != null) {
                existing.setQuantity(defaultQty);
                existing.setIsAvailable(defaultQty > 0);
                repository.save(existing);
            } else {
                RoomAvailability newAvailability = RoomAvailability.builder()
                        .room(room)
                        .date(today)
                        .quantity(defaultQty)
                        .isAvailable(defaultQty > 0)
                        .build();
                repository.save(newAvailability);
            }
        }
    }
    
    // Set room quantity to specific value
    public void setRoomQuantity(Long roomId, LocalDate date, int quantity) {
        RoomAvailability existing = repository.findFirstByRoomIdAndDate(roomId, date);
        
        if (existing != null) {
            existing.setQuantity(quantity);
            existing.setIsAvailable(quantity > 0);
            repository.save(existing);
        } else {
            Room room = roomRepository.findById(roomId)
                    .orElseThrow(() -> new RuntimeException("Room not found"));
            
            RoomAvailability newAvailability = RoomAvailability.builder()
                    .room(room)
                    .date(date)
                    .quantity(quantity)
                    .isAvailable(quantity > 0)
                    .build();
            repository.save(newAvailability);
        }
    }
}
