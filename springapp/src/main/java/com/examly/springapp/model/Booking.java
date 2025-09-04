package com.examly.springapp.model;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@AllArgsConstructor
@NoArgsConstructor
public class Booking {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long bookingId;

    @ManyToOne
    @JoinColumn(name = "room_id")
    private Room room;

    private String guestName;
    private String guestEmail;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private Double totalPrice;
    private String status;   // PENDING, APPROVED, REJECTED
    private LocalDateTime createdAt = LocalDateTime.now();
    public void setCustomerName(String guestName) {
        // TODO Auto-generated method stub
        this.guestName = guestName;
        throw new UnsupportedOperationException("Unimplemented method 'setCustomerName'");
    }
    public void setCustomerEmail(String guestEmail) {
        // TODO Auto-generated method stub
        this.guestEmail = guestEmail;
        throw new UnsupportedOperationException("Unimplemented method 'setCustomerEmail'");
    }
}
