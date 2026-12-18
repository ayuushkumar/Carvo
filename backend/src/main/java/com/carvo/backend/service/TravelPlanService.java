package com.carvo.backend.service;

import com.carvo.backend.dto.CreateTravelPlanRequest;
import com.carvo.backend.entity.TravelPlan;
import com.carvo.backend.entity.User;
import com.carvo.backend.repository.TravelPlanRepository;
import com.carvo.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TravelPlanService {

    private final TravelPlanRepository travelPlanRepository;
    private final UserRepository userRepository;

    public TravelPlanService(
            TravelPlanRepository travelPlanRepository,
            UserRepository userRepository
    ) {
        this.travelPlanRepository = travelPlanRepository;
        this.userRepository = userRepository;
    }

    // Create a new travel plan
    @Transactional
    public TravelPlan createTravelPlan(
            CreateTravelPlanRequest request,
            String authenticatedEmail
    ) {

        User user = userRepository
                .findByEmail(authenticatedEmail)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));

        if (request.getOrigin() == null ||
                request.getOrigin().isBlank() ||
                request.getDestination() == null ||
                request.getDestination().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Origin and destination are required"
            );
        }

        String origin = request.getOrigin().trim();
        String destination = request.getDestination().trim();

        if (origin.length() > 255 ||
                destination.length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Location cannot exceed 255 characters"
            );
        }

        if (origin.equalsIgnoreCase(destination)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Origin and destination cannot be the same"
            );
        }

        if (request.getDepartureTime() == null ||
                !request.getDepartureTime()
                        .isAfter(LocalDateTime.now())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Departure time must be in the future"
            );
        }

        if (request.getDescription() != null &&
                request.getDescription().length() > 500) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Description cannot exceed 500 characters"
            );
        }

        TravelPlan travelPlan = new TravelPlan();

        travelPlan.setUser(user);
        travelPlan.setOrigin(origin);
        travelPlan.setDestination(destination);
        travelPlan.setDepartureTime(request.getDepartureTime());
        travelPlan.setDescription(request.getDescription());
        travelPlan.setStatus("ACTIVE");

        return travelPlanRepository.save(travelPlan);
    }

    // Discover upcoming travel plans
    @Transactional(readOnly = true)
    public List<TravelPlan> getAvailableTravelPlans(
            String authenticatedEmail
    ) {

        return travelPlanRepository
                .findByStatusAndDepartureTimeAfterAndUser_EmailNotIgnoreCaseOrderByDepartureTimeAsc(
                        "ACTIVE",
                        LocalDateTime.now(),
                        authenticatedEmail
                );
    }

    // Search for travel buddies
    @Transactional(readOnly = true)
    public List<TravelPlan> searchTravelPlans(
            String origin,
            String destination,
            String authenticatedEmail
    ) {

        if (origin == null || origin.isBlank() ||
                destination == null || destination.isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Origin and destination are required"
            );
        }

        if (origin.trim().equalsIgnoreCase(destination.trim())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Origin and destination cannot be the same"
            );
        }

        return travelPlanRepository
                .findByOriginIgnoreCaseAndDestinationIgnoreCaseAndStatusAndDepartureTimeAfterAndUser_EmailNotIgnoreCaseOrderByDepartureTimeAsc(
                        origin.trim(),
                        destination.trim(),
                        "ACTIVE",
                        LocalDateTime.now(),
                        authenticatedEmail
                );
    }

    // Get the logged-in user's travel plans
    @Transactional(readOnly = true)
    public List<TravelPlan> getMyTravelPlans(
            String authenticatedEmail
    ) {

        return travelPlanRepository
                .findByUser_EmailIgnoreCaseOrderByDepartureTimeAsc(
                        authenticatedEmail
                );
    }

    // Cancel a travel plan
    @Transactional
    public TravelPlan cancelTravelPlan(
            Long planId,
            String authenticatedEmail
    ) {

        TravelPlan travelPlan = travelPlanRepository
                .findByIdAndUser_EmailIgnoreCase(
                        planId,
                        authenticatedEmail
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Travel plan not found"
                ));

        if ("CANCELLED".equals(travelPlan.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Travel plan is already cancelled"
            );
        }

        travelPlan.setStatus("CANCELLED");

        return travelPlanRepository.save(travelPlan);
    }
}
