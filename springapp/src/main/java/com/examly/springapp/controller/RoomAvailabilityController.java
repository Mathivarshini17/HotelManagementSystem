package com.examly.springapp.controller;

import com.examly.springapp.model.RoomAvailability;
import com.examly.springapp.service.RoomAvailabilityService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/room-availability")
public class RoomAvailabilityController {

    private final RoomAvailabilityService service;

    public RoomAvailabilityController(RoomAvailabilityService service) {
        this.service = service;
    }

    // ✅ Create or update availability
    @PostMapping
    public ResponseEntity<String> createAvailability(@RequestBody RoomAvailability roomAvailability) {
        try {
            RoomAvailability saved = service.save(roomAvailability);
            return ResponseEntity.ok("✅ Availability updated for room " +
                    saved.getRoom().getRoomType() + " on date " + saved.getDate() +
                    " | Quantity: " + saved.getQuantity());
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }

    // ✅ Book a room (decrease quantity by 1)
    @PostMapping("/book/{roomId}")
    public ResponseEntity<String> bookRoom(@PathVariable Long roomId) {
        LocalDate today = LocalDate.now();
        try {
            service.adjustRoomQuantity(roomId, today, -1);
            return ResponseEntity.ok("✅ Room booked successfully for today (ID: " + roomId + ")");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("❌ " + e.getMessage());
        }
    }

    // ✅ Cancel a booking (increase quantity by 1)
    @PostMapping("/cancel/{roomId}")
    public ResponseEntity<String> cancelRoom(@PathVariable Long roomId) {
        LocalDate today = LocalDate.now();
        try {
            service.adjustRoomQuantity(roomId, today, +1);
            return ResponseEntity.ok("↩️ Booking cancelled, room added back (ID: " + roomId + ")");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("❌ " + e.getMessage());
        }
    }

    // ✅ Get ALL records (not grouped, raw from DB)
    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAllAvailability() {
        List<RoomAvailability> availabilities = service.getAll();

        List<Map<String, Object>> response = availabilities.stream()
                .map(ra -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", ra.getId());
                    map.put("date", ra.getDate());
                    map.put("roomType", ra.getRoom() != null ? ra.getRoom().getRoomType() : null);
                    map.put("quantity", ra.getQuantity());
                    map.put("isAvailable", ra.getIsAvailable());
                    return map;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    // ✅ Get grouped availability summary for today
    @GetMapping("/available/today")
    public ResponseEntity<List<Map<String, Object>>> getAvailabilityToday() {
        LocalDate today = LocalDate.now();

        List<RoomAvailability> availabilities = service.getByDate(today);

        // Group by room type
        Map<String, Integer> availabilityMap = new HashMap<>();
        for (RoomAvailability ra : availabilities) {
            if (Boolean.TRUE.equals(ra.getIsAvailable()) && ra.getRoom() != null) {
                availabilityMap.merge(
                        ra.getRoom().getRoomType(),
                        ra.getQuantity(),
                        Integer::sum
                );
            }
        }

        // Convert to List<Map<String,Object>> for response
        List<Map<String, Object>> response = availabilityMap.entrySet().stream()
                .map(entry -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("roomType", entry.getKey());
                    map.put("availableRooms", entry.getValue());
                    return map;
                })
                .collect(Collectors.toList());

        return ResponseEntity.ok(response);
    }

    // ✅ DELETE a single record by ID
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteRoomAvailability(@PathVariable Long id) {
        try {
            service.deleteById(id);
            return ResponseEntity.ok("Record deleted successfully.");
        } catch (RuntimeException e) {
            return ResponseEntity.status(404).body(e.getMessage());
        }
    }

    // ✅ DELETE all records
    @DeleteMapping("/all")
    public ResponseEntity<String> deleteAllRoomAvailability() {
        service.deleteAll();
        return ResponseEntity.ok("All records deleted successfully.");
    }
    
    // ✅ Reset today's availability to default values
    @PostMapping("/reset/today")
    public ResponseEntity<String> resetTodayAvailability() {
        try {
            service.resetTodayAvailability();
            return ResponseEntity.ok("Today's availability reset successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    // ✅ Reduce room quantity for today (for testing)
    @PostMapping("/reduce/{roomId}")
    public ResponseEntity<String> reduceRoomQuantity(@PathVariable Long roomId) {
        try {
            service.adjustRoomQuantity(roomId, LocalDate.now(), -1);
            return ResponseEntity.ok("Room quantity reduced successfully.");
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
    
    // ✅ Update room availability quantity
    @PutMapping("/update/{roomId}")
    public ResponseEntity<String> updateRoomAvailability(
            @PathVariable Long roomId,
            @RequestParam int quantity,
            @RequestParam(required = false) String date) {
        try {
            LocalDate targetDate = date != null ? LocalDate.parse(date) : LocalDate.now();
            service.setRoomQuantity(roomId, targetDate, quantity);
            return ResponseEntity.ok("Room availability updated to " + quantity + " for date " + targetDate);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Error: " + e.getMessage());
        }
    }
}
