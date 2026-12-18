package com.carvo.backend.repository;

import com.carvo.backend.entity.ConnectionRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;
import java.util.Optional;

public interface ConnectionRequestRepository
        extends JpaRepository<ConnectionRequest, Long> {

    boolean existsBySender_IdAndReceiver_Id(
            Long senderId,
            Long receiverId
    );

    @EntityGraph(attributePaths = {"sender", "receiver"})
    List<ConnectionRequest>
    findByReceiver_IdOrderByCreatedAtDesc(
            Long receiverId
    );

    @EntityGraph(attributePaths = {"sender", "receiver"})
    List<ConnectionRequest>
    findBySender_IdOrderByCreatedAtDesc(
            Long senderId
    );

    @EntityGraph(attributePaths = {"sender", "receiver"})
    Optional<ConnectionRequest> findByIdAndReceiver_Id(
            Long requestId,
            Long receiverId
    );

    @EntityGraph(attributePaths = {"sender", "receiver"})
    List<ConnectionRequest>
    findBySender_IdAndStatusOrReceiver_IdAndStatus(
            Long senderId,
            String senderStatus,
            Long receiverId,
            String receiverStatus
    );
}
