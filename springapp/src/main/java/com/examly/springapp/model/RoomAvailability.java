package com.examly.springapp.model;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "room_availability")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RoomAvailability {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private LocalDate date;

    @Column(name = "is_available", nullable = false)
    @JsonProperty("isAvailable")
    private Boolean isAvailable; // Use Boolean instead of boolean

    @Builder.Default
    @Column(nullable = false)
    private Integer quantity = 1;


    @ManyToOne
    @JoinColumn(name = "room_id", nullable = false)
    @JsonBackReference  // tells Jackson: don't serialize back reference
    private Room room;

}
