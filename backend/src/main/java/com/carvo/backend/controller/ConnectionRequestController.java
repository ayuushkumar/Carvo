
package com.carvo.backend.controller;

import com.carvo.backend.dto.CreateConnectionRequest;
import com.carvo.backend.dto.RespondConnectionRequest;
import com.carvo.backend.entity.ConnectionRequest;
import com.carvo.backend.service.ConnectionRequestService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/community/connections")
public class ConnectionRequestController {

    private final ConnectionRequestService connectionService;

    public ConnectionRequestController(
            ConnectionRequestService connectionService
    ) {
        this.connectionService = connectionService;
    }

    // Send a connection request
    @PostMapping
    public ResponseEntity<Map<String, Object>> sendRequest(
            @RequestBody CreateConnectionRequest request,
            Authentication authentication
    ) {

        ConnectionRequest connection =
                connectionService.sendRequest(
                        request,
                        authentication.getName()
                );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(toResponse(connection));
    }

    // View incoming connection requests
    @GetMapping("/incoming")
    public List<Map<String, Object>> getIncomingRequests(
            Authentication authentication
    ) {

        return connectionService
                .getIncomingRequests(authentication.getName())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // View outgoing connection requests
    @GetMapping("/outgoing")
    public List<Map<String, Object>> getOutgoingRequests(
            Authentication authentication
    ) {

        return connectionService
                .getOutgoingRequests(authentication.getName())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Accept or reject a connection request
    @PatchMapping("/{requestId}/respond")
    public Map<String, Object> respondToRequest(
            @PathVariable Long requestId,
            @RequestBody RespondConnectionRequest request,
            Authentication authentication
    ) {

        ConnectionRequest connection =
                connectionService.respondToRequest(
                        requestId,
                        request,
                        authentication.getName()
                );

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", connection.getId());
        response.put("status", connection.getStatus());
        response.put("respondedAt", connection.getRespondedAt());
        response.put("message", "Connection request updated successfully");

        return response;
    }

    // View accepted connections
    @GetMapping("/my-connections")
    public List<Map<String, Object>> getMyConnections(
            Authentication authentication
    ) {

        return connectionService
                .getMyConnections(authentication.getName())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Convert entity into a safe API response
    private Map<String, Object> toResponse(
            ConnectionRequest connection
    ) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", connection.getId());

        response.put("senderId",
                connection.getSender().getId());

        response.put("senderName",
                connection.getSender().getFullName());

        response.put("receiverId",
                connection.getReceiver().getId());

        response.put("receiverName",
                connection.getReceiver().getFullName());

        response.put("message", connection.getMessage());
        response.put("status", connection.getStatus());
        response.put("createdAt", connection.getCreatedAt());
        response.put("respondedAt", connection.getRespondedAt());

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
