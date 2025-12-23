package com.reddit.controller;

import com.reddit.dto.UserResponse;
import com.reddit.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "Users", description = "User management endpoints")
public class UserController {
    
    private final UserService userService;
    
    @GetMapping("/{username}")
    @Operation(summary = "Get user profile by username")
    public ResponseEntity<UserResponse> getUserProfile(@PathVariable String username) {
        UserResponse profile = userService.getUserProfile(username);
        return ResponseEntity.ok(profile);
    }
    
    @PostMapping("/follow/{subreddit}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Follow a subreddit")
    public ResponseEntity<Void> followSubreddit(@PathVariable String subreddit) {
        userService.followSubreddit(subreddit);
        return ResponseEntity.ok().build();
    }
    
    @DeleteMapping("/follow/{subreddit}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Unfollow a subreddit")
    public ResponseEntity<Void> unfollowSubreddit(@PathVariable String subreddit) {
        userService.unfollowSubreddit(subreddit);
        return ResponseEntity.ok().build();
    }

    @PutMapping("/me")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Update current user's profile (avatar, bio)")
    public ResponseEntity<Void> updateProfile(@RequestBody UserProfileUpdate request) {
        userService.updateCurrentUserProfile(request.getAvatarUrl(), request.getBio());
        return ResponseEntity.ok().build();
    }

    public static class UserProfileUpdate {
        private String avatarUrl;
        private String bio;

        public String getAvatarUrl() { return avatarUrl; }
        public void setAvatarUrl(String avatarUrl) { this.avatarUrl = avatarUrl; }
        public String getBio() { return bio; }
        public void setBio(String bio) { this.bio = bio; }
    }
}