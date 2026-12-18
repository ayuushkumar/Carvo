
package com.carvo.backend.service;

import com.carvo.backend.dto.CreateConnectionRequest;
import com.carvo.backend.dto.RespondConnectionRequest;
import com.carvo.backend.entity.ConnectionRequest;
import com.carvo.backend.entity.User;
import com.carvo.backend.repository.ConnectionRequestRepository;
import com.carvo.backend.repository.UserRepository;
import org.springframework.transaction.annotation.Isolation;

import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Locale;

@Service
public class ConnectionRequestService {

    private final ConnectionRequestRepository connectionRepository;
    private final UserRepository userRepository;
    private final EntityManager entityManager;

    public ConnectionRequestService(
            ConnectionRequestRepository connectionRepository,
            UserRepository userRepository,
            EntityManager entityManager
    ) {
        this.connectionRepository = connectionRepository;
        this.userRepository = userRepository;
        this.entityManager = entityManager;
    }

    // Get authenticated user
    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // Send a connection request
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ConnectionRequest sendRequest(
            CreateConnectionRequest request,
            String authenticatedEmail
    ) {

        User sender = getUser(authenticatedEmail);

        if (request.getReceiverId() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Receiver ID is required"
            );
        }

        if (sender.getId().equals(request.getReceiverId())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "You cannot connect with yourself"
            );
        }

        User receiver = userRepository
                .findById(request.getReceiverId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Receiver not found"
                ));

        if (request.getMessage() != null &&
                request.getMessage().length() > 500) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Message cannot exceed 500 characters"
            );
        }

        // Lock both users in a consistent order
        // to prevent simultaneous reverse requests
        User first = sender.getId() < receiver.getId()
                ? sender : receiver;

        User second = sender.getId() < receiver.getId()
                ? receiver : sender;

        entityManager.lock(first, LockModeType.PESSIMISTIC_WRITE);
        entityManager.lock(second, LockModeType.PESSIMISTIC_WRITE);

        boolean alreadyExists =
                connectionRepository.existsBySender_IdAndReceiver_Id(
                        sender.getId(),
                        receiver.getId()
                ) ||
                        connectionRepository.existsBySender_IdAndReceiver_Id(
                                receiver.getId(),
                                sender.getId()
                        );

        if (alreadyExists) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "A connection request already exists"
            );
        }

        ConnectionRequest connection = new ConnectionRequest();

        connection.setSender(sender);
        connection.setReceiver(receiver);
        connection.setMessage(request.getMessage());
        connection.setStatus("PENDING");

        return connectionRepository.save(connection);
    }

    // Retrieve incoming requests
    @Transactional(readOnly = true)
    public List<ConnectionRequest> getIncomingRequests(
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);

        return connectionRepository
                .findByReceiver_IdOrderByCreatedAtDesc(
                        user.getId()
                );
    }

    // Retrieve outgoing requests
    @Transactional(readOnly = true)
    public List<ConnectionRequest> getOutgoingRequests(
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);

        return connectionRepository
                .findBySender_IdOrderByCreatedAtDesc(
                        user.getId()
                );
    }

    // Accept or reject a connection request
    @Transactional
    public ConnectionRequest respondToRequest(
            Long requestId,
            RespondConnectionRequest request,
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);

        ConnectionRequest connection = entityManager.find(
                ConnectionRequest.class,
                requestId,
                LockModeType.PESSIMISTIC_WRITE
        );

        if (connection == null ||
                !connection.getReceiver().getId()
                        .equals(user.getId())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Connection request not found"
            );
        }

        if (!"PENDING".equals(connection.getStatus())) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This request has already been responded to"
            );
        }

        if (request.getStatus() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Response status is required"
            );
        }

        String status = request.getStatus()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (!List.of("ACCEPTED", "REJECTED")
                .contains(status)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Status must be ACCEPTED or REJECTED"
            );
        }

        connection.setStatus(status);
        connection.setRespondedAt(LocalDateTime.now());

        return connectionRepository.save(connection);
    }

    // Retrieve accepted connections
    @Transactional(readOnly = true)
    public List<ConnectionRequest> getMyConnections(
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);

        return connectionRepository
                .findBySender_IdAndStatusOrReceiver_IdAndStatus(
                        user.getId(),
                        "ACCEPTED",
                        user.getId(),
                        "ACCEPTED"
                );
    }
}
