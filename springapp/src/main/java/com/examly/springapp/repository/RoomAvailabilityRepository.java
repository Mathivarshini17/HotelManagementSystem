package com.examly.springapp.repository;

import com.examly.springapp.model.RoomAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface RoomAvailabilityRepository extends JpaRepository<RoomAvailability, Long> {

    List<RoomAvailability> findByRoomId(Long roomId);

    List<RoomAvailability> findByDate(LocalDate date);

    List<RoomAvailability> findByRoomIdAndDate(Long roomId, LocalDate date);

    List<RoomAvailability> findByIsAvailableAndDateGreaterThanEqual(boolean isAvailable, LocalDate date);

    boolean existsByRoomIdAndDate(Long roomId, LocalDate date);
    
    RoomAvailability findFirstByRoomIdAndDate(Long roomId, LocalDate date);
}
