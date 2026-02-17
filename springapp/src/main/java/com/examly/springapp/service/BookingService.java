package com.examly.springapp.service;

import com.examly.springapp.model.Booking;
import com.examly.springapp.repository.BookingRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class BookingService {

    private final BookingRepository bookingRepository;
    private final RoomAvailabilityService roomAvailabilityService;

    public BookingService(BookingRepository bookingRepository,
                          RoomAvailabilityService roomAvailabilityService) {
        this.bookingRepository = bookingRepository;
        this.roomAvailabilityService = roomAvailabilityService;
    }

    public Booking saveBooking(Booking booking) {
        Booking saved = bookingRepository.save(booking);

        if (saved.getStatus() == Booking.Status.CONFIRMED) {
            updateAvailability(saved, -1); // reduce availability
        }
        return saved;
    }

    public Booking updateBookingStatus(Long bookingId, Booking.Status newStatus) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new RuntimeException("Booking not found"));

        Booking.Status oldStatus = booking.getStatus();
        booking.setStatus(newStatus);
        Booking updated = bookingRepository.save(booking);

        // If confirmed → reduce rooms
        if (oldStatus != Booking.Status.CONFIRMED && newStatus == Booking.Status.CONFIRMED) {
            updateAvailability(updated, -1);
        }

        // If canceled → restore rooms
        if (oldStatus == Booking.Status.CONFIRMED && newStatus == Booking.Status.CANCELED) {
            updateAvailability(updated, +1);
        }

        return updated;
    }

    private void updateAvailability(Booking booking, int change) {
        LocalDate date = booking.getCheckInDate();
        
        System.out.println("Updating availability for booking ID: " + booking.getId() + 
                          ", Room ID: " + booking.getRoom().getId() + 
                          ", Change: " + change);

        while (!date.isAfter(booking.getCheckOutDate().minusDays(1))) {
            System.out.println("Adjusting room quantity for date: " + date);
            roomAvailabilityService.adjustRoomQuantity(
                    booking.getRoom().getId(),
                    date,
                    change
            );
            date = date.plusDays(1);
        }
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Optional<Booking> getBookingById(Long id) {
        return bookingRepository.findById(id);
    }

    public void deleteBooking(Long id) {
        bookingRepository.deleteById(id);
    }
    
    public void confirmAllPendingBookings() {
        List<Booking> pendingBookings = bookingRepository.findAll().stream()
                .filter(b -> b.getStatus() == Booking.Status.PENDING)
                .toList();
        
        for (Booking booking : pendingBookings) {
            updateBookingStatus(booking.getId(), Booking.Status.CONFIRMED);
        }
    }
}
