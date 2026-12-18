package com.carvo.backend.repository;

import com.carvo.backend.entity.CommunityGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;

public interface CommunityGroupRepository
        extends JpaRepository<CommunityGroup, Long> {

    @EntityGraph(attributePaths = {"createdBy"})
    List<CommunityGroup> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"createdBy"})
    List<CommunityGroup>
    findByCategoryIgnoreCaseOrderByCreatedAtDesc(
            String category
    );

    @EntityGraph(attributePaths = {"createdBy"})
    List<CommunityGroup>
    findByNameContainingIgnoreCaseOrLocationContainingIgnoreCaseOrderByCreatedAtDesc(
            String name,
            String location
    );

    @EntityGraph(attributePaths = {"createdBy"})
    List<CommunityGroup>
    findByCreatedBy_EmailIgnoreCaseOrderByCreatedAtDesc(
            String email
    );
}
