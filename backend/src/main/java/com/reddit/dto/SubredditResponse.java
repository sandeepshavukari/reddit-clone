package com.reddit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SubredditResponse {
    
    private String name;
    private String description;
    private int memberCount;
    private int postCount;
    private boolean isFollowing;
}