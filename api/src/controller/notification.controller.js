import Notification from "../models/notification.model.js";
import { getIO } from "../config/socket.js";

// Create and emit a notification (internal helper, not an API endpoint)
export const createNotification = async ({ type, title, message, order, product, user }) => {
    try {
        const notification = await Notification.create({
            type,
            title,
            message,
            order: order || undefined,
            product: product || undefined,
            user: user || undefined,
        });

        // Emit to admin room in real-time
        try {
            const io = getIO();
            io.to("admin-room").emit("newNotification", notification);
        } catch (socketError) {
            console.error("Socket not ready, notification saved to DB only:", socketError.message);
        }

        return notification;
    } catch (error) {
        console.error("Error creating notification:", error);
        return null;
    }
};

// GET /api/notifications - Fetch all notifications for admin
export const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({})
            .sort({ createdAt: -1 })
            .limit(50)
            .populate("user", "firstName lastName email")
            .populate("order");

        return res.status(200).json({
            status: true,
            data: notifications,
            unreadCount: await Notification.countDocuments({ isRead: false }),
        });
    } catch (error) {
        console.error("Error fetching notifications:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

// PUT /api/notifications/read/:id - Mark a single notification as read
export const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        const notification = await Notification.findByIdAndUpdate(
            id,
            { isRead: true },
            { new: true }
        );

        if (!notification) {
            return res.status(404).json({ status: false, message: "Notification not found" });
        }

        return res.status(200).json({ status: true, data: notification });
    } catch (error) {
        console.error("Error marking notification as read:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

// PUT /api/notifications/readAll - Mark all notifications as read
export const markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany({ isRead: false }, { isRead: true });
        return res.status(200).json({ status: true, message: "All notifications marked as read" });
    } catch (error) {
        console.error("Error marking all as read:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

// DELETE /api/notifications/:id - Delete a notification
export const deleteNotification = async (req, res) => {
    try {
        const { id } = req.params;
        await Notification.findByIdAndDelete(id);
        return res.status(200).json({ status: true, message: "Notification deleted" });
    } catch (error) {
        console.error("Error deleting notification:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};
