import express from "express";
import {
    getOrCreateChat,
    sendMessage,
    getAllChats,
    getChatById,
    adminReply,
    closeChat,
} from "../controller/chat.controller.js";
import authenticate from "../middleware/authenticat.js";
import { verifyAdmin } from "../middleware/verifyAdmin.js";

const chatRouter = express.Router();

// Customer routes (authenticated)
chatRouter.get("/", authenticate, getOrCreateChat);
chatRouter.post("/message", authenticate, sendMessage);

// Admin routes
chatRouter.get("/admin/all", verifyAdmin, getAllChats);
chatRouter.get("/admin/:chatId", verifyAdmin, getChatById);
chatRouter.post("/admin/reply/:chatId", verifyAdmin, adminReply);
chatRouter.put("/admin/close/:chatId", verifyAdmin, closeChat);

export default chatRouter;
