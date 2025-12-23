package com.reddit.service;

import com.reddit.dto.UserResponse;
import com.reddit.entity.User;
import com.reddit.exception.ResourceNotFoundException;
import com.reddit.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {
    
    private final UserRepository userRepository;
    
    @Transactional(readOnly = true)
    public User getUserByUsername(String username) {
        return userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User", "username", username));
    }
    
    @Transactional(readOnly = true)
    public UserResponse getUserProfile(String username) {
        User user = getUserByUsername(username);
        
        int postCount = userRepository.countPostsByUserId(user.getId());
        int commentCount = userRepository.countCommentsByUserId(user.getId());
        
        return UserResponse.builder()
                .id(user.getId())
                .username(user.getUsername())
                .email(user.getEmail())
                .bio(user.getBio())
                .avatarUrl(user.getAvatarUrl())
                .karma(user.getKarma())
                .createdAt(user.getCreatedAt())
                .followedSubreddits(user.getFollowedSubreddits())
                .postCount(postCount)
                .commentCount(commentCount)
                .build();
    }
    
    @Transactional
    public void followSubreddit(String subreddit) {
        User currentUser = authService.getCurrentUser();
        currentUser.getFollowedSubreddits().add(subreddit.toLowerCase());
        userRepository.save(currentUser);
    }
    
    @Transactional
    public void unfollowSubreddit(String subreddit) {
        User currentUser = authService.getCurrentUser();
        currentUser.getFollowedSubreddits().remove(subreddit.toLowerCase());
        userRepository.save(currentUser);
    }
    
    private final AuthService authService;

    @Transactional
    public void updateCurrentUserProfile(String avatarUrl, String bio) {
        User current = authService.getCurrentUser();
        if (avatarUrl != null) current.setAvatarUrl(avatarUrl);
        if (bio != null) current.setBio(bio);
        userRepository.save(current);
    }
}