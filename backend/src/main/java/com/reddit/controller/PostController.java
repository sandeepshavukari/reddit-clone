package com.reddit.controller;

import com.reddit.dto.PostRequest;
import com.reddit.dto.PostResponse;
import com.reddit.service.PostService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@RequiredArgsConstructor
@Tag(name = "Posts", description = "Post management endpoints")
public class PostController {
    
    private final PostService postService;
    
    @GetMapping
    @Operation(summary = "Get all posts")
    public ResponseEntity<Page<PostResponse>> getAllPosts(
            @RequestParam(required = false, defaultValue = "latest") String sortBy,
            @RequestParam(required = false) String subreddit,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<PostResponse> posts = postService.getAllPosts(sortBy, subreddit, pageable);
        return ResponseEntity.ok(posts);
    }
    
    @GetMapping("/{id}")
    @Operation(summary = "Get post by ID")
    public ResponseEntity<PostResponse> getPostById(@PathVariable Long id) {
        PostResponse post = postService.getPostById(id);
        return ResponseEntity.ok(post);
    }
    
    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Create a new post")
    public ResponseEntity<PostResponse> createPost(@Valid @RequestBody PostRequest request) {
        PostResponse post = postService.createPost(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(post);
    }
    
    @PutMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Update post")
    public ResponseEntity<PostResponse> updatePost(
            @PathVariable Long id,
            @Valid @RequestBody PostRequest request) {
        PostResponse post = postService.updatePost(id, request);
        return ResponseEntity.ok(post);
    }
    
    @DeleteMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Delete post")
    public ResponseEntity<Void> deletePost(@PathVariable Long id) {
        postService.deletePost(id);
        return ResponseEntity.noContent().build();
    }
    
    @PostMapping("/{id}/vote")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Vote on a post")
    public ResponseEntity<PostResponse> votePost(
            @PathVariable Long id,
            @RequestParam String voteType) {
        PostResponse post = postService.votePost(id, voteType);
        return ResponseEntity.ok(post);
    }
    
    @GetMapping("/subreddits")
    @Operation(summary = "Get all subreddits")
    public ResponseEntity<List<String>> getAllSubreddits() {
        List<String> subreddits = postService.getAllSubreddits();
        return ResponseEntity.ok(subreddits);
    }
    
    @GetMapping("/user/{username}")
    @Operation(summary = "Get posts by user")
    public ResponseEntity<Page<PostResponse>> getPostsByUser(
            @PathVariable String username,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<PostResponse> posts = postService.getPostsByUser(username, pageable);
        return ResponseEntity.ok(posts);
    }
    
    @GetMapping("/subreddit/{subreddit}")
    @Operation(summary = "Get posts by subreddit")
    public ResponseEntity<Page<PostResponse>> getPostsBySubreddit(
            @PathVariable String subreddit,
            @RequestParam(required = false, defaultValue = "latest") String sortBy,
            @PageableDefault(size = 20) Pageable pageable) {
        Page<PostResponse> posts = postService.getPostsBySubreddit(subreddit, sortBy, pageable);
        return ResponseEntity.ok(posts);
    }
}