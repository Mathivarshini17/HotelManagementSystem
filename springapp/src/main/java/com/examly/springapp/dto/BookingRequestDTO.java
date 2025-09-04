// BookingRequestDTO.java
package com.examly.springapp.dto;

import java.time.LocalDate;

import lombok.Data;
@Data
public class BookingRequestDTO {
    private String guestName;
    private String guestEmail;
    private Long roomId;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;

    // Getters and Setters
}
