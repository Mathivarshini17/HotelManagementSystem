package com.examly.springapp.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import java.math.BigDecimal;
import java.util.List;

@Data
@AllArgsConstructor
public class RoomDTO {
    private Long id;
    private String roomNumber;
    private String roomType;
    private int capacity;
    private BigDecimal pricePerNight;
    private String description;
    private String amenities;
    private List<String> imageUrls;
    private int quantity;
}
