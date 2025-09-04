package com.examly.springapp.controller;

import com.examly.springapp.dto.BookingRequestDTO;
import com.examly.springapp.model.Booking;
import com.examly.springapp.model.Room;
import com.examly.springapp.repository.RoomRepository;
import com.examly.springapp.repository.BookingRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

private final BookingRepository bookingRepository;
private final RoomRepository roomRepository;

public BookingController(BookingRepository bookingRepository, RoomRepository roomRepository) {
this.bookingRepository = bookingRepository;
this.roomRepository = roomRepository;
}

    @PostMapping
public ResponseEntity<?> createBooking(@RequestBody BookingRequestDTO request) {
    if (request.getRoomId() == null) {
        return ResponseEntity.badRequest()
            .body(new ErrorMessage("Room ID is required for booking"));
    }

    Optional<Room> optRoom = roomRepository.findById(request.getRoomId());
    if (optRoom.isEmpty()) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
            .body(new ErrorMessage("Room not found with id: " + request.getRoomId()));
    }
    Room room = optRoom.get();
    if (!room.getAvailable()) {
        return ResponseEntity.badRequest()
            .body(new ErrorMessage("Room is not available"));
    }

    // Validate email
    if (request.getGuestEmail() == null ||
        !request.getGuestEmail().matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$")) {
        return ResponseEntity.badRequest()
            .body(new ErrorMessage("Invalid email format"));
    }

    // Validate dates
    if (request.getCheckInDate() != null && request.getCheckOutDate() != null &&
        !request.getCheckOutDate().isAfter(request.getCheckInDate())) {
        return ResponseEntity.badRequest()
            .body(new ErrorMessage("Check-out date must be after check-in date"));
    }

    Booking booking = new Booking();
    booking.setGuestName(request.getGuestName());
    booking.setGuestEmail(request.getGuestEmail());
    booking.setCheckInDate(request.getCheckInDate());
    booking.setCheckOutDate(request.getCheckOutDate());
    booking.setRoom(room);
   long nights = java.time.temporal.ChronoUnit.DAYS.between(
        request.getCheckInDate(), request.getCheckOutDate());
    booking.setTotalPrice(nights * room.getPricePerNight());

    booking.setStatus("PENDING");
    booking.setCreatedAt(java.time.LocalDateTime.now());

    room.setAvailable(false);
    roomRepository.save(room);

    Booking saved = bookingRepository.save(booking);
    return ResponseEntity.status(HttpStatus.CREATED).body(saved);
}


@GetMapping
public List<Booking> getAllBookings() {
return bookingRepository.findAll();
}

@GetMapping("/{id}")
public ResponseEntity<?> getBookingById(@PathVariable Long id) {
return bookingRepository.findById(id)
.<ResponseEntity<?>>map(ResponseEntity::ok)
.orElse(ResponseEntity.status(HttpStatus.NOT_FOUND)
.body(new ErrorMessage("Booking not found with id: " + id)));
}

@PutMapping("/{id}/status")
public ResponseEntity<?> updateBookingStatus(@PathVariable Long id, @RequestBody Booking req) {
Optional<Booking> bookingOpt = bookingRepository.findById(id);
if (bookingOpt.isEmpty()) {
return ResponseEntity.status(HttpStatus.NOT_FOUND)
.body(new ErrorMessage("Booking not found with id: " + id));
}

Booking booking = bookingOpt.get();
String status = req.getStatus();
if (!"APPROVED".equals(status) && !"REJECTED".equals(status)) {
return ResponseEntity.badRequest().body(new ErrorMessage("Invalid status"));
}

booking.setStatus(status);

        Room room = booking.getRoom();
        if ("APPROVED".equals(status)) {
            room.setAvailable(false);
        } else if ("REJECTED".equals(status)) {
            room.setAvailable(true);
        }
        roomRepository.save(room);
        bookingRepository.save(booking);

        return ResponseEntity.ok(booking);
    }

    // Inner class to return message in JSON
    static class ErrorMessage {
        private String message;

        public ErrorMessage(String message) {
            this.message = message;
        }
        public String getMessage() { return message; }
    }
}