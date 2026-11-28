package za.ac.cput.VendorLink.service;

import za.ac.cput.VendorLink.domain.Notification;
import za.ac.cput.VendorLink.domain.User;
import za.ac.cput.VendorLink.dto.response.NotificationResponse;

import java.util.List;

public interface NotificationService {

    Notification createNotification(User recipient, String title, String message, String type, Long referenceId);

    List<NotificationResponse> getUserNotifications(Long userId);

    long getUnreadCount(Long userId);

    void markAsRead(Long notificationId, Long userId);

    void markAllAsRead(Long userId);
}
