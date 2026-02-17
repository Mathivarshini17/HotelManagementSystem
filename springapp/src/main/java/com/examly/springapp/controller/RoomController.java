package com.examly.springapp.controller;

import com.examly.springapp.dto.RoomDTO;
import com.examly.springapp.model.Room;
import com.examly.springapp.service.RoomService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/rooms")
public class RoomController {

    private final RoomService roomService;

    public RoomController(RoomService roomService) {
        this.roomService = roomService;
    }

    // Get all rooms
    @GetMapping
    public List<RoomDTO> getAllRooms() {
        List<Room> rooms = roomService.getAllRooms();

        return rooms.stream().map(room -> new RoomDTO(
                room.getId(),
                room.getRoomNumber(),
                room.getRoomType(),
                room.getCapacity(),
                room.getPricePerNight(),
                room.getDescription(),
                room.getAmenities(),
                room.getImageUrls(),
                room.getQuantity() != null ? room.getQuantity() : 0
        )).toList();
    }

    // Get single room by ID
    @GetMapping("/{id}")
    public ResponseEntity<RoomDTO> getRoomById(@PathVariable Long id) {
        Optional<Room> optionalRoom = roomService.getRoomById(id);

        if (optionalRoom.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(null);
        }

        Room room = optionalRoom.get();
        
        // Set quantity from availability table
        List<Room> roomsWithQuantity = roomService.getAllRooms();
        Room roomWithQuantity = roomsWithQuantity.stream()
                .filter(r -> r.getId().equals(id))
                .findFirst()
                .orElse(room);
        
        RoomDTO roomDTO = new RoomDTO(
                room.getId(),
                room.getRoomNumber(),
                room.getRoomType(),
                room.getCapacity(),
                room.getPricePerNight(),
                room.getDescription(),
                room.getAmenities(),
                room.getImageUrls(),
                roomWithQuantity.getQuantity() != null ? roomWithQuantity.getQuantity() : 0
        );

        return ResponseEntity.ok(roomDTO);
    }


}