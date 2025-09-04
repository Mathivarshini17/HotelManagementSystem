package com.examly.springapp.service;

import com.examly.springapp.exception.InvalidEmailFormatException;

import com.examly.springapp.model.Booking;
import com.examly.springapp.model.Room;
import com.examly.springapp.repository.BookingRepository;
import com.examly.springapp.repository.RoomRepository;
import org.springframework.stereotype.Service;

import java.util.Optional;
import java.util.regex.Pattern;

@Service
public class BookingService {

    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;

    public BookingService(RoomRepository roomRepository, BookingRepository bookingRepository) {
        this.roomRepository = roomRepository;
        this.bookingRepository = bookingRepository;
    }

    public Booking createBooking(Long roomId, String customerName, String customerEmail) throws Exception {
        // 1. Check if room exists
        Optional<Room> optionalRoom = roomRepository.findById(roomId);
        if (optionalRoom.isEmpty()) {
            throw new Exception("Room with ID " + roomId + " not found");
        }
        Room room = optionalRoom.get();

        // 2. Check if room is available
        if (!room.getAvailable()) {
            throw new Exception("Room with ID " + roomId + " is not available");
        }

        // 3. Validate email format
        if (!isValidEmail(customerEmail)) {
            throw new InvalidEmailFormatException("Invalid email format: " + customerEmail);
        }

        // 4. Save booking
        Booking booking = new Booking();
        booking.setRoom(room);
        booking.setCustomerName(customerName);
        booking.setCustomerEmail(customerEmail);

        // Optionally mark room unavailable after booking
        room.setAvailable(false);
        roomRepository.save(room);

        return bookingRepository.save(booking);
    }

    private boolean isValidEmail(String email) {
        String regex = "^[A-Za-z0-9+_.-]+@(.+)$";
        return Pattern.compile(regex).matcher(email).matches();
    }
}
