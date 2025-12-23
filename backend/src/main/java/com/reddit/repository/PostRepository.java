package com.reddit.repository;

import com.reddit.entity.Post;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    
    Page<Post> findAllByOrderByCreatedAtDesc(Pageable pageable);
    
    Page<Post> findAllByOrderByVoteCountDesc(Pageable pageable);
    
    Page<Post> findBySubredditOrderByCreatedAtDesc(String subreddit, Pageable pageable);
    
    Page<Post> findBySubredditOrderByVoteCountDesc(String subreddit, Pageable pageable);
    
    Page<Post> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    
    List<Post> findTop10ByOrderByVoteCountDesc();
    
    @Query("SELECT DISTINCT p.subreddit FROM Post p ORDER BY p.subreddit")
    List<String> findDistinctSubreddits();
    
    @Query("SELECT p FROM Post p WHERE LOWER(p.subreddit) = LOWER(:subreddit)")
    Page<Post> findBySubredditIgnoreCase(@Param("subreddit") String subreddit, Pageable pageable);
    
    @Query("SELECT COUNT(p) FROM Post p WHERE p.user.id = :userId")
    int countByUserId(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(p) FROM Post p WHERE p.subreddit = :subreddit")
    int countBySubreddit(@Param("subreddit") String subreddit);
    
    @Query("SELECT p FROM Post p WHERE p.user.id = :userId ORDER BY p.createdAt DESC")
    List<Post> findRecentPostsByUserId(@Param("userId") Long userId, Pageable pageable);
    
    @Query("SELECT p FROM Post p JOIN p.tags t WHERE t IN :tags ORDER BY p.voteCount DESC")
    Page<Post> findByTags(@Param("tags") List<String> tags, Pageable pageable);
    
    Optional<Post> findByIdAndUserId(Long id, Long userId);
}