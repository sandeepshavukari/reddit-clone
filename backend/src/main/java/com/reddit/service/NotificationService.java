package com.reddit.service;

import com.reddit.entity.Notification;
import com.reddit.entity.User;
import com.reddit.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NotificationService {

    private final NotificationRepository notificationRepository;

    @Transactional
    public Notification createNotification(User recipient, String type, String message, Long postId, Long commentId) {
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setType(type);
        n.setMessage(message);
        n.setRelatedPostId(postId);
        n.setRelatedCommentId(commentId);
        n.setRead(false);
        return notificationRepository.save(n);
    }

    @Transactional(readOnly = true)
    public long getUnreadCount(User recipient) {
        return notificationRepository.countUnreadByRecipient(recipient);
    }
}
