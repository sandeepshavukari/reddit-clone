package com.reddit.service;

import com.reddit.dto.PostRequest;
import com.reddit.dto.PostResponse;
import com.reddit.entity.Post;
import com.reddit.entity.User;
import com.reddit.entity.Vote;
import com.reddit.exception.ResourceNotFoundException;
import com.reddit.repository.PostRepository;
import com.reddit.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class PostService {
    
    private final PostRepository postRepository;
    private final VoteRepository voteRepository;
    private final AuthService authService;
    private final UserService userService;
    private final NotificationService notificationService;
    
    @Transactional
    public PostResponse createPost(PostRequest request) {
        User currentUser = authService.getCurrentUser();
        
        Post post = new Post();
        post.setTitle(request.getTitle());
        post.setContent(request.getContent());
        post.setLink(request.getLink());
        post.setPhotoUrl(request.getPhotoUrl());
        post.setUser(currentUser);
        post.setSubreddit(request.getSubreddit().toLowerCase());
        
        if (request.getTags() != null) {
            post.setTags(request.getTags());
        }
        
        Post savedPost = postRepository.save(post);
        
        return mapToResponse(savedPost);
    }
    
    @Transactional(readOnly = true)
    public Page<PostResponse> getAllPosts(String sortBy, String subreddit, Pageable pageable) {
        Page<Post> posts;
        
        if (subreddit != null && !subreddit.isEmpty()) {
            if ("popular".equalsIgnoreCase(sortBy)) {
                posts = postRepository.findBySubredditIgnoreCase(subreddit, pageable);
            } else {
                posts = postRepository.findBySubredditIgnoreCase(subreddit, pageable);
            }
        } else {
            if ("popular".equalsIgnoreCase(sortBy)) {
                posts = postRepository.findAllByOrderByVoteCountDesc(pageable);
            } else {
                posts = postRepository.findAllByOrderByCreatedAtDesc(pageable);
            }
        }
        
        return posts.map(this::mapToResponse);
    }
    
    @Transactional(readOnly = true)
    public PostResponse getPostById(Long id) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post", "id", id));
        
        return mapToResponse(post);
    }
    
    @Transactional
    public PostResponse updatePost(Long id, PostRequest request) {
        User currentUser = authService.getCurrentUser();
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post", "id", id));
        
        // Check ownership
        if (!post.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You are not authorized to update this post");
        }
        
        post.setTitle(request.getTitle());
        post.setContent(request.getContent());
        post.setLink(request.getLink());
        post.setPhotoUrl(request.getPhotoUrl());
        post.setSubreddit(request.getSubreddit().toLowerCase());
        
        if (request.getTags() != null) {
            post.setTags(request.getTags());
        }
        
        Post updatedPost = postRepository.save(post);
        return mapToResponse(updatedPost);
    }
    
    @Transactional
    public void deletePost(Long id) {
        User currentUser = authService.getCurrentUser();
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Post", "id", id));
        
        // Check ownership
        if (!post.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You are not authorized to delete this post");
        }
        
        postRepository.delete(post);
    }
    
    @Transactional
    public PostResponse votePost(Long postId, String voteType) {
        User currentUser = authService.getCurrentUser();
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post", "id", postId));
        
        // Check if user already voted
        Vote existingVote = voteRepository.findByUserIdAndPostId(currentUser.getId(), postId).orElse(null);
        
        if (existingVote != null) {
            // If same vote type, remove vote
            if (existingVote.getVoteType().name().equalsIgnoreCase(voteType)) {
                voteRepository.delete(existingVote);
                if ("UPVOTE".equalsIgnoreCase(voteType)) {
                    post.decrementVoteCount();
                } else {
                    post.incrementVoteCount(); // Removing downvote increases count
                }
            } else {
                // Change vote type
                existingVote.setVoteType(Vote.VoteType.valueOf(voteType.toUpperCase()));
                voteRepository.save(existingVote);
                if ("UPVOTE".equalsIgnoreCase(voteType)) {
                    post.incrementVoteCount(); // Changing from downvote to upvote adds 2
                    post.incrementVoteCount();
                } else {
                    post.decrementVoteCount(); // Changing from upvote to downvote subtracts 2
                    post.decrementVoteCount();
                }
            }
        } else {
            // Create new vote
            Vote vote = new Vote();
            vote.setUser(currentUser);
            vote.setPost(post);
            vote.setVoteType(Vote.VoteType.valueOf(voteType.toUpperCase()));
            vote.setActive(true);
            voteRepository.save(vote);
            
            if ("UPVOTE".equalsIgnoreCase(voteType)) {
                post.incrementVoteCount();
            } else {
                post.decrementVoteCount();
            }
            // notify post owner on vote
            if (!currentUser.getId().equals(post.getUser().getId())) {
                String msg = currentUser.getUsername() + " " + ("UPVOTE".equalsIgnoreCase(voteType) ? "upvoted" : "downvoted") + " your post: " + post.getTitle();
                notificationService.createNotification(post.getUser(), "VOTE", msg, post.getId(), null);
            }
        }
        
        Post updatedPost = postRepository.save(post);
        return mapToResponse(updatedPost);
    }
    
    @Transactional(readOnly = true)
    public List<String> getAllSubreddits() {
        return postRepository.findDistinctSubreddits();
    }
    
    @Transactional(readOnly = true)
    public Page<PostResponse> getPostsByUser(String username, Pageable pageable) {
        User user = userService.getUserByUsername(username);
        Page<Post> posts = postRepository.findByUserIdOrderByCreatedAtDesc(user.getId(), pageable);
        return posts.map(this::mapToResponse);
    }
    
    @Transactional(readOnly = true)
    public Page<PostResponse> getPostsBySubreddit(String subreddit, String sortBy, Pageable pageable) {
        Page<Post> posts;
        
        if ("popular".equalsIgnoreCase(sortBy)) {
            posts = postRepository.findBySubredditIgnoreCase(subreddit, pageable);
        } else {
            posts = postRepository.findBySubredditIgnoreCase(subreddit, pageable);
        }
        
        return posts.map(this::mapToResponse);
    }
    
    private PostResponse mapToResponse(Post post) {
        User currentUser = authService.getCurrentUser();
        boolean isOwner = currentUser != null && post.getUser().getId().equals(currentUser.getId());
        
        String userVote = null;
        if (currentUser != null) {
            Vote vote = voteRepository.findByUserIdAndPostId(currentUser.getId(), post.getId()).orElse(null);
            if (vote != null && vote.isActive()) {
                userVote = vote.getVoteType().name();
            }
        }
        
        return PostResponse.builder()
                .id(post.getId())
                .title(post.getTitle())
                .content(post.getContent())
                .link(post.getLink())
                .photoUrl(post.getPhotoUrl())
                .subreddit(post.getSubreddit())
                .author(post.getUser().getUsername())
                .authorAvatarUrl(post.getUser().getAvatarUrl())
                .voteCount(post.getVoteCount())
                .commentCount(post.getCommentCount())
                .createdAt(post.getCreatedAt())
                .updatedAt(post.getUpdatedAt())
                .tags(post.getTags())
                .userVote(userVote)
                .isOwner(isOwner)
                .build();
    }
}