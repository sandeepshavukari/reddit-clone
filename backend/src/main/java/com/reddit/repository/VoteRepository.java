package com.reddit.repository;

import com.reddit.entity.Vote;
import com.reddit.entity.Vote.VoteType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface VoteRepository extends JpaRepository<Vote, Long> {
    
    Optional<Vote> findByUserIdAndPostId(Long userId, Long postId);
    
    Optional<Vote> findByUserIdAndCommentId(Long userId, Long commentId);
    
    @Query("SELECT COUNT(v) FROM Vote v WHERE v.post.id = :postId AND v.voteType = :voteType AND v.active = true")
    int countByPostIdAndVoteType(@Param("postId") Long postId, @Param("voteType") VoteType voteType);
    
    @Query("SELECT COUNT(v) FROM Vote v WHERE v.comment.id = :commentId AND v.voteType = :voteType AND v.active = true")
    int countByCommentIdAndVoteType(@Param("commentId") Long commentId, @Param("voteType") VoteType voteType);
    
    @Query("SELECT v FROM Vote v WHERE v.user.id = :userId AND v.post.id = :postId AND v.active = true")
    Optional<Vote> findActiveVoteByUserAndPost(@Param("userId") Long userId, @Param("postId") Long postId);
    
    @Query("SELECT v FROM Vote v WHERE v.user.id = :userId AND v.comment.id = :commentId AND v.active = true")
    Optional<Vote> findActiveVoteByUserAndComment(@Param("userId") Long userId, @Param("commentId") Long commentId);
}