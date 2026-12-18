package com.carvo.backend.service;

import com.carvo.backend.dto.CreateCommunityGroupRequest;
import com.carvo.backend.entity.CommunityGroup;
import com.carvo.backend.entity.GroupMember;
import com.carvo.backend.entity.User;
import com.carvo.backend.repository.CommunityGroupRepository;
import com.carvo.backend.repository.GroupMemberRepository;
import com.carvo.backend.repository.UserRepository;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.List;
import java.util.Locale;

@Service
public class CommunityGroupService {

    private final CommunityGroupRepository groupRepository;
    private final GroupMemberRepository memberRepository;
    private final UserRepository userRepository;

    public CommunityGroupService(
            CommunityGroupRepository groupRepository,
            GroupMemberRepository memberRepository,
            UserRepository userRepository
    ) {
        this.groupRepository = groupRepository;
        this.memberRepository = memberRepository;
        this.userRepository = userRepository;
    }

    // Get authenticated user
    private User getUser(String email) {

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "User not found"
                ));
    }

    // Find community group
    private CommunityGroup getGroup(Long groupId) {

        return groupRepository.findById(groupId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Community group not found"
                ));
    }

    // Create a community group
    @Transactional
    public CommunityGroup createGroup(
            CreateCommunityGroupRequest request,
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);

        if (request.getName() == null ||
                request.getName().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Group name is required"
            );
        }

        if (request.getName().trim().length() > 100) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Group name cannot exceed 100 characters"
            );
        }

        if (request.getDescription() != null &&
                request.getDescription().length() > 500) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Description cannot exceed 500 characters"
            );
        }

        if (request.getLocation() == null ||
                request.getLocation().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Location is required"
            );
        }

        if (request.getLocation().trim().length() > 255) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Location cannot exceed 255 characters"
            );
        }

        if (request.getCategory() == null) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Category is required"
            );
        }

        String category = request.getCategory()
                .trim()
                .toUpperCase(Locale.ROOT);

        if (!List.of("COLLEGE", "CITY", "ROUTE")
                .contains(category)) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid community category"
            );
        }

        CommunityGroup group = new CommunityGroup();

        group.setName(request.getName().trim());
        group.setDescription(request.getDescription());
        group.setCategory(category);
        group.setLocation(request.getLocation().trim());
        group.setCreatedBy(user);

        CommunityGroup savedGroup =
                groupRepository.save(group);

        // Automatically add creator as ADMIN
        GroupMember admin = new GroupMember();

        admin.setGroup(savedGroup);
        admin.setUser(user);
        admin.setRole("ADMIN");

        memberRepository.save(admin);

        return savedGroup;
    }

    // Discover all groups
    @Transactional(readOnly = true)
    public List<CommunityGroup> getAllGroups() {

        return groupRepository
                .findAllByOrderByCreatedAtDesc();
    }

    // Filter groups by category
    @Transactional(readOnly = true)
    public List<CommunityGroup> getGroupsByCategory(
            String category
    ) {

        if (category == null ||
                !List.of("COLLEGE", "CITY", "ROUTE")
                        .contains(category.trim()
                                .toUpperCase(Locale.ROOT))) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Invalid community category"
            );
        }

        return groupRepository
                .findByCategoryIgnoreCaseOrderByCreatedAtDesc(
                        category.trim()
                );
    }

    // Search groups
    @Transactional(readOnly = true)
    public List<CommunityGroup> searchGroups(
            String keyword
    ) {

        if (keyword == null || keyword.isBlank()) {

            return groupRepository
                    .findAllByOrderByCreatedAtDesc();
        }

        return groupRepository
                .findByNameContainingIgnoreCaseOrLocationContainingIgnoreCaseOrderByCreatedAtDesc(
                        keyword.trim(),
                        keyword.trim()
                );
    }

    // Join a community group
    @Transactional
    public GroupMember joinGroup(
            Long groupId,
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);
        CommunityGroup group = getGroup(groupId);

        if (memberRepository.existsByGroup_IdAndUser_Id(
                groupId,
                user.getId()
        )) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "You have already joined this group"
            );
        }

        GroupMember member = new GroupMember();

        member.setGroup(group);
        member.setUser(user);
        member.setRole("MEMBER");

        try {

            return memberRepository.saveAndFlush(member);

        } catch (DataIntegrityViolationException exception) {

            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Unable to join group due to a membership conflict"
            );
        }
    }

    // Leave a community group
    @Transactional
    public void leaveGroup(
            Long groupId,
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);

        GroupMember member = memberRepository
                .findByGroup_IdAndUser_Id(
                        groupId,
                        user.getId()
                )
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "You are not a member of this group"
                ));

        if ("ADMIN".equals(member.getRole())) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Group admin cannot leave the group"
            );
        }

        memberRepository.delete(member);
    }

    // Retrieve group members
    @Transactional(readOnly = true)
    public List<GroupMember> getGroupMembers(
            Long groupId,
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);

        getGroup(groupId);

        if (!memberRepository.existsByGroup_IdAndUser_Id(
                groupId,
                user.getId()
        )) {

            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Only group members can view the member list"
            );
        }

        return memberRepository
                .findByGroup_IdOrderByJoinedAtAsc(groupId);
    }

    // Retrieve groups joined by current user
    @Transactional(readOnly = true)
    public List<GroupMember> getMyGroups(
            String authenticatedEmail
    ) {

        User user = getUser(authenticatedEmail);

        return memberRepository
                .findByUser_IdOrderByJoinedAtDesc(
                        user.getId()
                );
    }

    // Get total members in a group
    @Transactional(readOnly = true)
    public long getMemberCount(Long groupId) {

        getGroup(groupId);

        return memberRepository.countByGroup_Id(groupId);
    }
}
