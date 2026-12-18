package com.carvo.backend.repository;

import com.carvo.backend.entity.GroupMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.EntityGraph;

import java.util.List;
import java.util.Optional;

public interface GroupMemberRepository
        extends JpaRepository<GroupMember, Long> {

    boolean existsByGroup_IdAndUser_Id(
            Long groupId,
            Long userId
    );

    Optional<GroupMember> findByGroup_IdAndUser_Id(
            Long groupId,
            Long userId
    );

    @EntityGraph(attributePaths = {"user"})
    List<GroupMember> findByGroup_IdOrderByJoinedAtAsc(
            Long groupId
    );

    @EntityGraph(attributePaths = {"group", "group.createdBy"})
    List<GroupMember> findByUser_IdOrderByJoinedAtDesc(
            Long userId
    );

    long countByGroup_Id(Long groupId);
}
