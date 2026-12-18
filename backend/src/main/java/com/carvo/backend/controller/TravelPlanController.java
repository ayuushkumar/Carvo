
package com.carvo.backend.controller;

import com.carvo.backend.dto.CreateTravelPlanRequest;
import com.carvo.backend.entity.TravelPlan;
import com.carvo.backend.service.TravelPlanService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/community/travel-plans")
public class TravelPlanController {

    private final TravelPlanService travelPlanService;

    public TravelPlanController(
            TravelPlanService travelPlanService
    ) {
        this.travelPlanService = travelPlanService;
    }

    // Create a travel plan
    @PostMapping
    public ResponseEntity<Map<String, Object>> createTravelPlan(
            @RequestBody CreateTravelPlanRequest request,
            Authentication authentication
    ) {

        TravelPlan plan = travelPlanService.createTravelPlan(
                request,
                authentication.getName()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(toResponse(plan));
    }

    // Discover available travel buddies
    @GetMapping
    public List<Map<String, Object>> getAvailableTravelPlans(
            Authentication authentication
    ) {

        return travelPlanService
                .getAvailableTravelPlans(authentication.getName())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Search travel buddies by route
    @GetMapping("/search")
    public List<Map<String, Object>> searchTravelPlans(
            @RequestParam String origin,
            @RequestParam String destination,
            Authentication authentication
    ) {

        return travelPlanService
                .searchTravelPlans(
                        origin,
                        destination,
                        authentication.getName()
                )
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Get my travel plans
    @GetMapping("/my-plans")
    public List<Map<String, Object>> getMyTravelPlans(
            Authentication authentication
    ) {

        return travelPlanService
                .getMyTravelPlans(authentication.getName())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Cancel a travel plan
    @DeleteMapping("/{planId}")
    public Map<String, Object> cancelTravelPlan(
            @PathVariable Long planId,
            Authentication authentication
    ) {

        TravelPlan plan = travelPlanService.cancelTravelPlan(
                planId,
                authentication.getName()
        );

        return Map.of(
                "planId", plan.getId(),
                "status", plan.getStatus(),
                "message", "Travel plan cancelled successfully"
        );
    }

    // Convert entity into a safe API response
    private Map<String, Object> toResponse(TravelPlan plan) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", plan.getId());
        response.put("userId", plan.getUser().getId());
        response.put("userName", plan.getUser().getFullName());
        response.put("origin", plan.getOrigin());
        response.put("destination", plan.getDestination());
        response.put("departureTime", plan.getDepartureTime());
        response.put("description", plan.getDescription());
        response.put("status", plan.getStatus());
        response.put("createdAt", plan.getCreatedAt());

        return response;
    }

    // Handle service errors
    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<Map<String, Object>> handleException(
            ResponseStatusException exception
    ) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("message", exception.getReason());
        response.put("status", exception.getStatusCode().value());

        return ResponseEntity
                .status(exception.getStatusCode())
                .body(response);
    }
}
