package com.reddit.repository;

import com.reddit.entity.Comment;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CommentRepository extends JpaRepository<Comment, Long> {
    
    Page<Comment> findByPostIdOrderByCreatedAtDesc(Long postId, Pageable pageable);
    
    Page<Comment> findByPostIdAndParentCommentIsNullOrderByVoteCountDesc(Long postId, Pageable pageable);
    
    List<Comment> findByPostIdAndParentCommentIdOrderByCreatedAtAsc(Long postId, Long parentCommentId);
    
    Page<Comment> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    
    @Query("SELECT COUNT(c) FROM Comment c WHERE c.post.id = :postId")
    int countByPostId(@Param("postId") Long postId);
    
    @Query("SELECT COUNT(c) FROM Comment c WHERE c.user.id = :userId")
    int countByUserId(@Param("userId") Long userId);
    
    @Query("SELECT c FROM Comment c WHERE c.post.id = :postId ORDER BY c.voteCount DESC")
    Page<Comment> findTopCommentsByPostId(@Param("postId") Long postId, Pageable pageable);
    
    Optional<Comment> findByIdAndUserId(Long id, Long userId);
}