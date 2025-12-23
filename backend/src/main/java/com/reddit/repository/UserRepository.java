package com.reddit.repository;

import com.reddit.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    
    Optional<User> findByUsername(String username);
    
    Optional<User> findByEmail(String email);
    
    Optional<User> findByUsernameOrEmail(String username, String email);
    
    boolean existsByUsername(String username);
    
    boolean existsByEmail(String email);
    
    @Query("SELECT COUNT(p) FROM User u JOIN u.posts p WHERE u.id = :userId")
    int countPostsByUserId(@Param("userId") Long userId);
    
    @Query("SELECT COUNT(c) FROM User u JOIN u.comments c WHERE u.id = :userId")
    int countCommentsByUserId(@Param("userId") Long userId);
}