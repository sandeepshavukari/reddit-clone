package com.reddit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;
import java.util.Set;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserResponse {
    
    private Long id;
    private String username;
    private String email;
    private String bio;
    private String avatarUrl;
    private int karma;
    private LocalDateTime createdAt;
    private Set<String> followedSubreddits;
    private int postCount;
    private int commentCount;
}