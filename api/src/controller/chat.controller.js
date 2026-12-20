import Chat from "../models/chat.model.js";

// GET /api/chat - Get or create a chat session for the logged-in user
export const getOrCreateChat = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        let chat = await Chat.findOne({ user: userId, status: "active" });

        if (!chat) {
            chat = await Chat.create({
                user: userId,
                messages: [
                    {
                        sender: "admin",
                        text: "Hi! 👋 Welcome to Apala Bazar. How can we help you today?",
                    },
                ],
                lastMessage: "Hi! 👋 Welcome to Apala Bazar. How can we help you today?",
                lastMessageAt: new Date(),
            });
        }

        return res.status(200).json({ status: true, data: chat });
    } catch (error) {
        console.error("Error getting/creating chat:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

// POST /api/chat/message - Customer sends a message
export const sendMessage = async (req, res) => {
    try {
        const userId = req.user._id || req.user.id;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ status: false, message: "Message is required" });
        }

        let chat = await Chat.findOne({ user: userId, status: "active" });

        if (!chat) {
            chat = await Chat.create({
                user: userId,
                messages: [],
            });
        }

        const message = {
            sender: "customer",
            text: text.trim(),
            timestamp: new Date(),
        };

        chat.messages.push(message);
        chat.lastMessage = text.trim();
        chat.lastMessageAt = new Date();
        chat.adminRead = false;
        chat.userRead = true;
        await chat.save();

        return res.status(200).json({ status: true, data: message, chatId: chat._id });
    } catch (error) {
        console.error("Error sending message:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

// ──── Admin Routes ────

// GET /api/chat/admin/all - Get all chat sessions for admin
export const getAllChats = async (req, res) => {
    try {
        const chats = await Chat.find({})
            .populate("user", "firstName lastName email profileImage userName")
            .sort({ lastMessageAt: -1 });

        return res.status(200).json({ status: true, data: chats });
    } catch (error) {
        console.error("Error fetching chats:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

// GET /api/chat/admin/:chatId - Get a specific chat
export const getChatById = async (req, res) => {
    try {
        const { chatId } = req.params;
        const chat = await Chat.findById(chatId).populate(
            "user",
            "firstName lastName email profileImage userName"
        );

        if (!chat) {
            return res.status(404).json({ status: false, message: "Chat not found" });
        }

        // Mark as admin-read
        chat.adminRead = true;
        await chat.save();

        return res.status(200).json({ status: true, data: chat });
    } catch (error) {
        console.error("Error fetching chat:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

// POST /api/chat/admin/reply/:chatId - Admin replies to a chat
export const adminReply = async (req, res) => {
    try {
        const { chatId } = req.params;
        const { text } = req.body;

        if (!text || !text.trim()) {
            return res.status(400).json({ status: false, message: "Message is required" });
        }

        const chat = await Chat.findById(chatId);

        if (!chat) {
            return res.status(404).json({ status: false, message: "Chat not found" });
        }

        const message = {
            sender: "admin",
            text: text.trim(),
            timestamp: new Date(),
        };

        chat.messages.push(message);
        chat.lastMessage = text.trim();
        chat.lastMessageAt = new Date();
        chat.adminRead = true;
        chat.userRead = false;
        await chat.save();

        return res.status(200).json({ status: true, data: message, chatId: chat._id });
    } catch (error) {
        console.error("Error sending admin reply:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};

// PUT /api/chat/admin/close/:chatId - Close a chat
export const closeChat = async (req, res) => {
    try {
        const { chatId } = req.params;
        const chat = await Chat.findByIdAndUpdate(chatId, { status: "closed" }, { new: true });

        if (!chat) {
            return res.status(404).json({ status: false, message: "Chat not found" });
        }

        return res.status(200).json({ status: true, message: "Chat closed", data: chat });
    } catch (error) {
        console.error("Error closing chat:", error);
        return res.status(500).json({ status: false, message: "Internal server error" });
    }
};
