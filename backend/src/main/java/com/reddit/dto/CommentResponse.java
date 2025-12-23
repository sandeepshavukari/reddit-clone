package com.reddit.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CommentResponse {
    
    private Long id;
    private String content;
    private String author;
    private String authorAvatarUrl;
    private Long postId;
    private Long parentCommentId;
    private int voteCount;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private String userVote; // "UPVOTE", "DOWNVOTE", or null
    private boolean isOwner;
}