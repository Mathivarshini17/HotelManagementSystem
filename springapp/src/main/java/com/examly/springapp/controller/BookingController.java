package com.examly.springapp.controller;

import com.examly.springapp.model.Booking;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;
import com.examly.springapp.service.BookingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bookings")
public class BookingController {

    @Autowired
    private BookingService bookingService;

    @Autowired
    private UserRepository userRepository;

    // Guest creates a booking (default status = PENDING)
    @PostMapping
    public Booking createBooking(@RequestBody Booking booking) {
        booking.setStatus(Booking.Status.PENDING);
        return bookingService.saveBooking(booking);
    }

    // Guest views their own bookings
    @GetMapping
    public List<Booking> getBookingsByUser(@RequestParam Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return bookingService.getAllBookings().stream()
                .filter(b -> b.getUser().getId().equals(user.getId()))
                .toList();
    }

    // Admin/Guest updates booking status (CONFIRMED / CANCELED)
    @PutMapping("/{id}/status")
    public Booking updateBookingStatus(
            @PathVariable Long id,
            @RequestParam Booking.Status status
    ) {
        return bookingService.updateBookingStatus(id, status);
    }
    @GetMapping("/my")
    public List<Booking> getMyBookings(@RequestParam Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return bookingService.getAllBookings().stream()
                .filter(b -> b.getUser().getId().equals(user.getId()))
                .toList();
    }

    @GetMapping("/all-test")
    public List<Booking> getAllBookingsTest() {
        return bookingService.getAllBookings();
    }
    
    @PostMapping("/confirm-all-pending")
    public String confirmAllPendingBookings() {
        bookingService.confirmAllPendingBookings();
        return "All pending bookings confirmed";
    }
}
