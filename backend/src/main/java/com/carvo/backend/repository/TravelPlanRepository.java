package com.carvo.backend.repository;

import com.carvo.backend.entity.TravelPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface TravelPlanRepository
        extends JpaRepository<TravelPlan, Long> {

    @EntityGraph(attributePaths = {"user"})
    List<TravelPlan>
    findByStatusAndDepartureTimeAfterAndUser_EmailNotIgnoreCaseOrderByDepartureTimeAsc(
            String status,
            LocalDateTime departureTime,
            String email
    );

    @EntityGraph(attributePaths = {"user"})
    List<TravelPlan>
    findByOriginIgnoreCaseAndDestinationIgnoreCaseAndStatusAndDepartureTimeAfterAndUser_EmailNotIgnoreCaseOrderByDepartureTimeAsc(
            String origin,
            String destination,
            String status,
            LocalDateTime departureTime,
            String email
    );

    @EntityGraph(attributePaths = {"user"})
    List<TravelPlan>
    findByUser_EmailIgnoreCaseOrderByDepartureTimeAsc(
            String email
    );

    Optional<TravelPlan> findByIdAndUser_EmailIgnoreCase(
            Long id,
            String email
    );
}
