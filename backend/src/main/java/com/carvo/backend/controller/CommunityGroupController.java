
package com.carvo.backend.controller;

import com.carvo.backend.dto.CreateCommunityGroupRequest;
import com.carvo.backend.entity.CommunityGroup;
import com.carvo.backend.entity.GroupMember;
import com.carvo.backend.service.CommunityGroupService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/community/groups")
public class CommunityGroupController {

    private final CommunityGroupService groupService;

    public CommunityGroupController(
            CommunityGroupService groupService
    ) {
        this.groupService = groupService;
    }

    // Create a community group
    @PostMapping
    public ResponseEntity<Map<String, Object>> createGroup(
            @RequestBody CreateCommunityGroupRequest request,
            Authentication authentication
    ) {

        CommunityGroup group = groupService.createGroup(
                request,
                authentication.getName()
        );

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(toGroupResponse(group));
    }

    // Discover all community groups
    @GetMapping
    public List<Map<String, Object>> getAllGroups() {

        return groupService.getAllGroups()
                .stream()
                .map(this::toGroupResponse)
                .toList();
    }

    // Filter groups by category
    @GetMapping("/category")
    public List<Map<String, Object>> getGroupsByCategory(
            @RequestParam String category
    ) {

        return groupService.getGroupsByCategory(category)
                .stream()
                .map(this::toGroupResponse)
                .toList();
    }

    // Search groups by name or location
    @GetMapping("/search")
    public List<Map<String, Object>> searchGroups(
            @RequestParam String keyword
    ) {

        return groupService.searchGroups(keyword)
                .stream()
                .map(this::toGroupResponse)
                .toList();
    }

    // Join a community group
    @PostMapping("/{groupId}/join")
    public ResponseEntity<Map<String, Object>> joinGroup(
            @PathVariable Long groupId,
            Authentication authentication
    ) {

        GroupMember member = groupService.joinGroup(
                groupId,
                authentication.getName()
        );

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("membershipId", member.getId());
        response.put("groupId", groupId);
        response.put("role", member.getRole());
        response.put("joinedAt", member.getJoinedAt());
        response.put("message", "Group joined successfully");

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(response);
    }

    // Leave a community group
    @DeleteMapping("/{groupId}/leave")
    public Map<String, Object> leaveGroup(
            @PathVariable Long groupId,
            Authentication authentication
    ) {

        groupService.leaveGroup(
                groupId,
                authentication.getName()
        );

        return Map.of(
                "groupId", groupId,
                "message", "Group left successfully"
        );
    }

    // View group members
    @GetMapping("/{groupId}/members")
    public List<Map<String, Object>> getGroupMembers(
            @PathVariable Long groupId,
            Authentication authentication
    ) {

        return groupService.getGroupMembers(
                        groupId,
                        authentication.getName()
                )
                .stream()
                .map(this::toMemberResponse)
                .toList();
    }

    // View my joined groups
    @GetMapping("/my-groups")
    public List<Map<String, Object>> getMyGroups(
            Authentication authentication
    ) {

        return groupService.getMyGroups(
                        authentication.getName()
                )
                .stream()
                .map(member -> {

                    Map<String, Object> response =
                            toGroupResponse(member.getGroup());

                    response.put("role", member.getRole());
                    response.put("joinedAt", member.getJoinedAt());

                    return response;
                })
                .toList();
    }

    // Get group member count
    @GetMapping("/{groupId}/member-count")
    public Map<String, Object> getMemberCount(
            @PathVariable Long groupId
    ) {

        return Map.of(
                "groupId", groupId,
                "memberCount", groupService.getMemberCount(groupId)
        );
    }

    // Convert group entity into safe API response
    private Map<String, Object> toGroupResponse(
            CommunityGroup group
    ) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("id", group.getId());
        response.put("name", group.getName());
        response.put("description", group.getDescription());
        response.put("category", group.getCategory());
        response.put("location", group.getLocation());
        response.put("createdById", group.getCreatedBy().getId());
        response.put("createdByName", group.getCreatedBy().getFullName());
        response.put("createdAt", group.getCreatedAt());
        response.put("memberCount", groupService.getMemberCount(group.getId()));

        return response;
    }

    // Convert group member into safe API response
    private Map<String, Object> toMemberResponse(
            GroupMember member
    ) {

        Map<String, Object> response = new LinkedHashMap<>();

        response.put("membershipId", member.getId());
        response.put("userId", member.getUser().getId());
        response.put("userName", member.getUser().getFullName());
        response.put("role", member.getRole());
        response.put("joinedAt", member.getJoinedAt());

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
