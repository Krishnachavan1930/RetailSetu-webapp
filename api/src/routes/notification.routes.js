import express from "express";
import {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification,
} from "../controller/notification.controller.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const notificationRouter = express.Router();

// All notification routes are admin-only
notificationRouter.get("/", verifyAdmin, getNotifications);
notificationRouter.put("/read/:id", verifyAdmin, markAsRead);
notificationRouter.put("/readAll", verifyAdmin, markAllAsRead);
notificationRouter.delete("/:id", verifyAdmin, deleteNotification);

export default notificationRouter;
