package com.reddit.repository;

import com.reddit.entity.Notification;
import com.reddit.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificationRepository extends JpaRepository<Notification, Long> {

    @Query("select count(n) from Notification n where n.recipient = :user and n.read = false")
    long countUnreadByRecipient(@Param("user") User user);
}
