package com.reddit.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.Set;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PostRequest {
    
    @NotBlank(message = "Title is required")
    @Size(max = 300, message = "Title cannot exceed 300 characters")
    private String title;
    
    @Size(max = 40000, message = "Content cannot exceed 40000 characters")
    private String content;
    
    private String link;
    
    private String photoUrl;
    
    @NotBlank(message = "Subreddit is required")
    @Size(min = 3, max = 21, message = "Subreddit must be between 3 and 21 characters")
    private String subreddit;
    
    private Set<String> tags;
}