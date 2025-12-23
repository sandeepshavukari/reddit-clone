package com.reddit.service;

import com.reddit.dto.CommentRequest;
import com.reddit.dto.CommentResponse;
import com.reddit.entity.Comment;
import com.reddit.entity.Post;
import com.reddit.entity.User;
import com.reddit.entity.Vote;
import com.reddit.exception.ResourceNotFoundException;
import com.reddit.repository.CommentRepository;
import com.reddit.repository.PostRepository;
import com.reddit.repository.VoteRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class CommentService {
    
    private final CommentRepository commentRepository;
    private final PostRepository postRepository;
    private final VoteRepository voteRepository;
    private final AuthService authService;
    private final NotificationService notificationService;
    
    @Transactional
    public CommentResponse createComment(Long postId, CommentRequest request) {
        User currentUser = authService.getCurrentUser();
        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new ResourceNotFoundException("Post", "id", postId));
        
        Comment comment = new Comment();
        comment.setContent(request.getContent());
        comment.setPost(post);
        comment.setUser(currentUser);
        
        if (request.getParentCommentId() != null) {
            Comment parentComment = commentRepository.findById(request.getParentCommentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", request.getParentCommentId()));
            comment.setParentComment(parentComment);
        }
        
        Comment savedComment = commentRepository.save(comment);
        post.incrementCommentCount();
        postRepository.save(post);
        // create notification for post owner (if someone else commented)
        if (!currentUser.getId().equals(post.getUser().getId())) {
            String msg = currentUser.getUsername() + " commented on your post: " + post.getTitle();
            notificationService.createNotification(post.getUser(), "COMMENT", msg, post.getId(), savedComment.getId());
        }
        
        return mapToResponse(savedComment);
    }
    
    @Transactional(readOnly = true)
    public Page<CommentResponse> getCommentsByPostId(Long postId, Pageable pageable) {
        Page<Comment> comments = commentRepository.findByPostIdOrderByCreatedAtDesc(postId, pageable);
        return comments.map(this::mapToResponse);
    }
    
    @Transactional
    public CommentResponse updateComment(Long id, CommentRequest request) {
        User currentUser = authService.getCurrentUser();
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));
        
        // Check ownership
        if (!comment.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You are not authorized to update this comment");
        }
        
        comment.setContent(request.getContent());
        Comment updatedComment = commentRepository.save(comment);
        
        return mapToResponse(updatedComment);
    }
    
    @Transactional
    public void deleteComment(Long id) {
        User currentUser = authService.getCurrentUser();
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", id));
        
        // Check ownership
        if (!comment.getUser().getId().equals(currentUser.getId())) {
            throw new RuntimeException("You are not authorized to delete this comment");
        }
        
        // Update post comment count
        Post post = comment.getPost();
        post.decrementCommentCount();
        postRepository.save(post);
        
        commentRepository.delete(comment);
    }
    
    @Transactional
    public CommentResponse voteComment(Long commentId, String voteType) {
        User currentUser = authService.getCurrentUser();
        Comment comment = commentRepository.findById(commentId)
                .orElseThrow(() -> new ResourceNotFoundException("Comment", "id", commentId));
        
        // Check if user already voted
        Vote existingVote = voteRepository.findByUserIdAndCommentId(currentUser.getId(), commentId).orElse(null);
        boolean isNewVote = false;
        
        if (existingVote != null) {
            // If same vote type, remove vote
            if (existingVote.getVoteType().name().equalsIgnoreCase(voteType)) {
                voteRepository.delete(existingVote);
                if ("UPVOTE".equalsIgnoreCase(voteType)) {
                    comment.decrementVoteCount();
                } else {
                    comment.incrementVoteCount(); // Removing downvote increases count
                }
            } else {
                // Change vote type
                existingVote.setVoteType(Vote.VoteType.valueOf(voteType.toUpperCase()));
                voteRepository.save(existingVote);
                if ("UPVOTE".equalsIgnoreCase(voteType)) {
                    comment.incrementVoteCount(); // Changing from downvote to upvote adds 2
                    comment.incrementVoteCount();
                } else {
                    comment.decrementVoteCount(); // Changing from upvote to downvote subtracts 2
                    comment.decrementVoteCount();
                }
            }
        } else {
            // Create new vote
            Vote vote = new Vote();
            vote.setUser(currentUser);
            vote.setComment(comment);
            vote.setVoteType(Vote.VoteType.valueOf(voteType.toUpperCase()));
            vote.setActive(true);
            voteRepository.save(vote);
            isNewVote = true;
            
            if ("UPVOTE".equalsIgnoreCase(voteType)) {
                comment.incrementVoteCount();
            } else {
                comment.decrementVoteCount();
            }
        }
        
        // Create notification for comment owner if new upvote (and not the owner voting)
        if (isNewVote && "UPVOTE".equalsIgnoreCase(voteType) && !currentUser.getId().equals(comment.getUser().getId())) {
            String msg = currentUser.getUsername() + " liked your comment";
            notificationService.createNotification(comment.getUser(), "VOTE", msg, comment.getPost().getId(), comment.getId());
        }
        
        Comment updatedComment = commentRepository.save(comment);
        return mapToResponse(updatedComment);
    }
    
    private CommentResponse mapToResponse(Comment comment) {
        User currentUser = authService.getCurrentUser();
        boolean isOwner = currentUser != null && comment.getUser().getId().equals(currentUser.getId());
        
        String userVote = null;
        if (currentUser != null) {
            Vote vote = voteRepository.findByUserIdAndCommentId(currentUser.getId(), comment.getId()).orElse(null);
            if (vote != null && vote.isActive()) {
                userVote = vote.getVoteType().name();
            }
        }
        
        return CommentResponse.builder()
                .id(comment.getId())
                .content(comment.getContent())
                .author(comment.getUser().getUsername())
                .authorAvatarUrl(comment.getUser().getAvatarUrl())
                .postId(comment.getPost().getId())
                .parentCommentId(comment.getParentComment() != null ? comment.getParentComment().getId() : null)
                .voteCount(comment.getVoteCount())
                .createdAt(comment.getCreatedAt())
                .updatedAt(comment.getUpdatedAt())
                .userVote(userVote)
                .isOwner(isOwner)
                .build();
    }
}