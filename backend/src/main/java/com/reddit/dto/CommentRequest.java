package com.reddit.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CommentRequest {
    
    @NotBlank(message = "Content is required")
    @Size(max = 10000, message = "Comment cannot exceed 10000 characters")
    private String content;
    
    private Long parentCommentId;
}