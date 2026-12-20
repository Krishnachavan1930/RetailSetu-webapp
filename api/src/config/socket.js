import { Server } from "socket.io";

let io;

export const initializeSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: [
                "http://localhost:3000",
                "http://apalabajar.com",
                "http://www.apalabajar.com",
            ],
            methods: ["GET", "POST", "PUT", "DELETE"],
            credentials: true,
        },
    });

    io.on("connection", (socket) => {
        console.log("🔌 New client connected:", socket.id);

        // ── Admin Room ──
        socket.on("joinAdmin", () => {
            socket.join("admin-room");
            console.log(`🛡️  Admin joined admin-room: ${socket.id}`);
        });

        // ── Chat Rooms ──
        // Customer joins their own chat room
        socket.on("joinChat", (chatId) => {
            socket.join(`chat-${chatId}`);
            console.log(`💬 User joined chat-${chatId}: ${socket.id}`);
        });

        // Customer sends a chat message
        socket.on("chatMessage", (data) => {
            const { chatId, message } = data;
            // Broadcast to all in that chat room (admin + customer)
            socket.to(`chat-${chatId}`).emit("newChatMessage", {
                chatId,
                message,
            });
            // Also notify admin room about new message
            io.to("admin-room").emit("chatUpdate", {
                chatId,
                message,
                type: "new_message",
            });
        });

        // Admin sends a reply
        socket.on("adminChatReply", (data) => {
            const { chatId, message } = data;
            // Send to the specific chat room
            socket.to(`chat-${chatId}`).emit("newChatMessage", {
                chatId,
                message,
            });
        });

        // Typing indicators
        socket.on("typing", (data) => {
            const { chatId, sender } = data;
            socket.to(`chat-${chatId}`).emit("userTyping", { chatId, sender });
        });

        socket.on("stopTyping", (data) => {
            const { chatId, sender } = data;
            socket.to(`chat-${chatId}`).emit("userStopTyping", { chatId, sender });
        });

        socket.on("disconnect", () => {
            console.log("❌ Client disconnected:", socket.id);
        });
    });

    return io;
};

export const getIO = () => {
    if (!io) {
        throw new Error("Socket.io not initialized! Call initializeSocket first.");
    }
    return io;
};
