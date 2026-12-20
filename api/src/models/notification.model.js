import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["ORDER_PLACED", "ORDER_CANCELLED", "ORDER_STATUS_UPDATED", "NEW_USER", "LOW_STOCK", "GENERAL"],
    required: true,
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  order: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "orders",
  },
  product: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "products",
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
  },
  isRead: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now, expires: "7d" }, // Auto-delete after 7 days
});

const Notification = mongoose.model("Notification", notificationSchema);

export default Notification;
