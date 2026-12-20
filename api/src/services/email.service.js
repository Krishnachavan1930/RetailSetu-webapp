import nodemailer from "nodemailer";
import dotenv from "dotenv";
dotenv.config();

// Create reusable transporter
const createTransporter = () => {
    return nodemailer.createTransport({
        host: "smtp.gmail.com",
        port: 587,
        secure: false,
        auth: {
            user: "shivkumarloharkar2002@gmail.com",
            pass: "jpmm sugq vqdz khpa",
        },
    });
};

// ──────────────────────────────────────
//  ORDER CONFIRMATION EMAIL
// ──────────────────────────────────────
export const sendOrderConfirmationEmail = async (userEmail, userName, order) => {
    try {
        const transporter = createTransporter();
        const orderId = order._id.toString().slice(-8).toUpperCase();
        const orderDate = new Date(order.orderDate || Date.now()).toLocaleDateString("en-IN", {
            day: "numeric",
            month: "long",
            year: "numeric",
        });

        const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
    </head>
    <body style="margin:0;padding:0;background-color:#fff7ed;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);margin-top:20px;margin-bottom:20px;">
        
        <!-- Header -->
        <div style="background:linear-gradient(135deg,#f97316,#eab308);padding:30px 24px;text-align:center;">
          <div style="width:50px;height:50px;background:rgba(255,255,255,0.2);border-radius:12px;display:inline-flex;align-items:center;justify-content:center;margin-bottom:12px;">
            <span style="color:#fff;font-weight:900;font-size:18px;">RS</span>
          </div>
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;">Order Confirmed! 🎉</h1>
          <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Thank you for shopping with Apala Bazar</p>
        </div>

        <!-- Body -->
        <div style="padding:28px 24px;">
          <p style="color:#334155;font-size:16px;margin:0 0 20px;">Hi <strong>${userName || "Valued Customer"}</strong>,</p>
          <p style="color:#64748b;font-size:14px;line-height:1.6;margin:0 0 24px;">
            Your order has been placed successfully! We're getting it ready for you. Here are your order details:
          </p>

          <!-- Order Details Card -->
          <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:20px;margin-bottom:24px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Order ID</td>
                <td style="padding:8px 0;color:#1e293b;font-size:13px;font-weight:600;text-align:right;">#${orderId}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Order Date</td>
                <td style="padding:8px 0;color:#1e293b;font-size:13px;font-weight:600;text-align:right;">${orderDate}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Total Items</td>
                <td style="padding:8px 0;color:#1e293b;font-size:13px;font-weight:600;text-align:right;">${order.totalItem || "—"}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Payment Method</td>
                <td style="padding:8px 0;color:#1e293b;font-size:13px;font-weight:600;text-align:right;">${order.paymentDetails?.paymentMethod || "COD"}</td>
              </tr>
              <tr style="border-top:1px dashed #fed7aa;">
                <td style="padding:12px 0 8px;color:#f97316;font-size:15px;font-weight:700;">Total Amount</td>
                <td style="padding:12px 0 8px;color:#f97316;font-size:15px;font-weight:700;text-align:right;">₹${order.totalDiscountedPrice || order.totalPrice}</td>
              </tr>
            </table>
          </div>

          ${order.discount > 0 ? `
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:8px;padding:12px 16px;margin-bottom:24px;text-align:center;">
            <span style="color:#16a34a;font-size:13px;font-weight:600;">🎊 You saved ₹${order.discount} on this order!</span>
          </div>
          ` : ""}

          <!-- Status Timeline -->
          <div style="margin-bottom:24px;">
            <h3 style="color:#1e293b;font-size:14px;margin:0 0 12px;">Order Status</h3>
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="background:#f97316;color:#fff;padding:4px 12px;border-radius:20px;font-size:12px;font-weight:600;">ORDERED</span>
              <span style="color:#cbd5e1;">→</span>
              <span style="background:#e2e8f0;color:#94a3b8;padding:4px 12px;border-radius:20px;font-size:12px;">PACKED</span>
              <span style="color:#cbd5e1;">→</span>
              <span style="background:#e2e8f0;color:#94a3b8;padding:4px 12px;border-radius:20px;font-size:12px;">SHIPPED</span>
              <span style="color:#cbd5e1;">→</span>
              <span style="background:#e2e8f0;color:#94a3b8;padding:4px 12px;border-radius:20px;font-size:12px;">DELIVERED</span>
            </div>
          </div>

          <p style="color:#64748b;font-size:13px;line-height:1.6;margin:0 0 24px;">
            We'll send you another email once your order has been shipped. You can track your order status from your profile.
          </p>

          <!-- CTA Button -->
          <div style="text-align:center;">
            <a href="http://apalabajar.com/myprofile" style="display:inline-block;background:linear-gradient(135deg,#f97316,#eab308);color:#fff;text-decoration:none;padding:12px 32px;border-radius:10px;font-weight:600;font-size:14px;">
              Track Your Order
            </a>
          </div>
        </div>

        <!-- Footer -->
        <div style="background:#f8fafc;padding:20px 24px;text-align:center;border-top:1px solid #f1f5f9;">
          <p style="color:#94a3b8;font-size:12px;margin:0 0 4px;">Need help? Contact us at support@apalabajar.com</p>
          <p style="color:#cbd5e1;font-size:11px;margin:0;">© ${new Date().getFullYear()} Apala Bazar (RetailSetu). All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>`;

        await transporter.sendMail({
            from: `"Apala Bazar" <${process.env.EMAIL_USER || "shivkumarloharkar2002@gmail.com"}>`,
            to: userEmail,
            subject: `✅ Order Confirmed - #${orderId} | Apala Bazar`,
            html: htmlContent,
        });

        console.log(`📧 Order confirmation email sent to ${userEmail}`);
    } catch (error) {
        console.error("Error sending order confirmation email:", error.message);
    }
};

// ──────────────────────────────────────
//  ORDER SHIPPED EMAIL
// ──────────────────────────────────────
export const sendOrderShippedEmail = async (userEmail, userName, order) => {
    try {
        const transporter = createTransporter();
        const orderId = order._id.toString().slice(-8).toUpperCase();

        const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="margin:0;padding:0;background-color:#fff7ed;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);margin-top:20px;margin-bottom:20px;">
        <div style="background:linear-gradient(135deg,#3b82f6,#06b6d4);padding:30px 24px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;">Your Order is Shipped! 🚚</h1>
          <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Order #${orderId} is on its way</p>
        </div>
        <div style="padding:28px 24px;">
          <p style="color:#334155;font-size:16px;margin:0 0 20px;">Hi <strong>${userName || "Valued Customer"}</strong>,</p>
          <p style="color:#64748b;font-size:14px;line-height:1.6;margin:0 0 24px;">
            Great news! Your order has been shipped and is on its way to you. You can expect delivery within 2-5 business days.
          </p>
          <div style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:12px;padding:20px;margin-bottom:24px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr>
                <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Order ID</td>
                <td style="padding:8px 0;color:#1e293b;font-size:13px;font-weight:600;text-align:right;">#${orderId}</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Status</td>
                <td style="padding:8px 0;color:#3b82f6;font-size:13px;font-weight:600;text-align:right;">SHIPPED 🚚</td>
              </tr>
              <tr>
                <td style="padding:8px 0;color:#94a3b8;font-size:13px;">Total Amount</td>
                <td style="padding:8px 0;color:#1e293b;font-size:13px;font-weight:600;text-align:right;">₹${order.totalDiscountedPrice || order.totalPrice}</td>
              </tr>
            </table>
          </div>
          <div style="text-align:center;">
            <a href="http://apalabajar.com/ordertracking" style="display:inline-block;background:linear-gradient(135deg,#3b82f6,#06b6d4);color:#fff;text-decoration:none;padding:12px 32px;border-radius:10px;font-weight:600;font-size:14px;">
              Track Shipment
            </a>
          </div>
        </div>
        <div style="background:#f8fafc;padding:20px 24px;text-align:center;border-top:1px solid #f1f5f9;">
          <p style="color:#94a3b8;font-size:12px;margin:0 0 4px;">Need help? Contact us at support@apalabajar.com</p>
          <p style="color:#cbd5e1;font-size:11px;margin:0;">© ${new Date().getFullYear()} Apala Bazar (RetailSetu). All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>`;

        await transporter.sendMail({
            from: `"Apala Bazar" <${process.env.EMAIL_USER || "shivkumarloharkar2002@gmail.com"}>`,
            to: userEmail,
            subject: `🚚 Order Shipped - #${orderId} | Apala Bazar`,
            html: htmlContent,
        });

        console.log(`📧 Order shipped email sent to ${userEmail}`);
    } catch (error) {
        console.error("Error sending order shipped email:", error.message);
    }
};

// ──────────────────────────────────────
//  ORDER DELIVERED EMAIL
// ──────────────────────────────────────
export const sendOrderDeliveredEmail = async (userEmail, userName, order) => {
    try {
        const transporter = createTransporter();
        const orderId = order._id.toString().slice(-8).toUpperCase();

        const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="margin:0;padding:0;background-color:#fff7ed;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);margin-top:20px;margin-bottom:20px;">
        <div style="background:linear-gradient(135deg,#22c55e,#16a34a);padding:30px 24px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;">Order Delivered! 🎊</h1>
          <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Order #${orderId} has been delivered</p>
        </div>
        <div style="padding:28px 24px;">
          <p style="color:#334155;font-size:16px;margin:0 0 20px;">Hi <strong>${userName || "Valued Customer"}</strong>,</p>
          <p style="color:#64748b;font-size:14px;line-height:1.6;margin:0 0 24px;">
            Your order has been successfully delivered! We hope you love everything. If you have any concerns, please don't hesitate to reach out.
          </p>
          <div style="background:#f0fdf4;border:1px solid #bbf7d0;border-radius:12px;padding:20px;margin-bottom:24px;text-align:center;">
            <p style="color:#16a34a;font-size:18px;font-weight:700;margin:0 0 4px;">✅ Delivered Successfully</p>
            <p style="color:#4ade80;font-size:13px;margin:0;">Order #${orderId} • ₹${order.totalDiscountedPrice || order.totalPrice}</p>
          </div>
          <p style="color:#64748b;font-size:14px;line-height:1.6;margin:0 0 24px;">
            📝 <strong>Your feedback matters!</strong> Please take a moment to review your products and help other shoppers.
          </p>
          <div style="text-align:center;">
            <a href="http://apalabajar.com/myprofile" style="display:inline-block;background:linear-gradient(135deg,#22c55e,#16a34a);color:#fff;text-decoration:none;padding:12px 32px;border-radius:10px;font-weight:600;font-size:14px;">
              Rate Your Order
            </a>
          </div>
        </div>
        <div style="background:#f8fafc;padding:20px 24px;text-align:center;border-top:1px solid #f1f5f9;">
          <p style="color:#94a3b8;font-size:12px;margin:0 0 4px;">Thank you for shopping with us! 🧡</p>
          <p style="color:#cbd5e1;font-size:11px;margin:0;">© ${new Date().getFullYear()} Apala Bazar (RetailSetu). All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>`;

        await transporter.sendMail({
            from: `"Apala Bazar" <${process.env.EMAIL_USER || "shivkumarloharkar2002@gmail.com"}>`,
            to: userEmail,
            subject: `🎊 Order Delivered - #${orderId} | Apala Bazar`,
            html: htmlContent,
        });

        console.log(`📧 Order delivered email sent to ${userEmail}`);
    } catch (error) {
        console.error("Error sending order delivered email:", error.message);
    }
};

// ──────────────────────────────────────
//  ORDER CANCELLED EMAIL
// ──────────────────────────────────────
export const sendOrderCancelledEmail = async (userEmail, userName, order) => {
    try {
        const transporter = createTransporter();
        const orderId = order._id.toString().slice(-8).toUpperCase();

        const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
    <body style="margin:0;padding:0;background-color:#fff7ed;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 20px rgba(0,0,0,0.08);margin-top:20px;margin-bottom:20px;">
        <div style="background:linear-gradient(135deg,#ef4444,#dc2626);padding:30px 24px;text-align:center;">
          <h1 style="color:#fff;margin:0;font-size:24px;font-weight:700;">Order Cancelled ❌</h1>
          <p style="color:rgba(255,255,255,0.85);margin:8px 0 0;font-size:14px;">Order #${orderId} has been cancelled</p>
        </div>
        <div style="padding:28px 24px;">
          <p style="color:#334155;font-size:16px;margin:0 0 20px;">Hi <strong>${userName || "Valued Customer"}</strong>,</p>
          <p style="color:#64748b;font-size:14px;line-height:1.6;margin:0 0 24px;">
            Your order #${orderId} has been cancelled. If payment was made online, a refund will be processed within 5-7 business days.
          </p>
          <div style="background:#fef2f2;border:1px solid #fecaca;border-radius:12px;padding:20px;margin-bottom:24px;text-align:center;">
            <p style="color:#dc2626;font-size:16px;font-weight:700;margin:0 0 4px;">Order Cancelled</p>
            <p style="color:#f87171;font-size:13px;margin:0;">Amount: ₹${order.totalDiscountedPrice || order.totalPrice}</p>
          </div>
          <p style="color:#64748b;font-size:14px;line-height:1.6;margin:0 0 24px;">
            We're sorry to see this order go. If you'd like to place a new order or have questions, we're here to help!
          </p>
          <div style="text-align:center;">
            <a href="http://apalabajar.com" style="display:inline-block;background:linear-gradient(135deg,#f97316,#eab308);color:#fff;text-decoration:none;padding:12px 32px;border-radius:10px;font-weight:600;font-size:14px;">
              Continue Shopping
            </a>
          </div>
        </div>
        <div style="background:#f8fafc;padding:20px 24px;text-align:center;border-top:1px solid #f1f5f9;">
          <p style="color:#94a3b8;font-size:12px;margin:0 0 4px;">Need help? Contact us at support@apalabajar.com</p>
          <p style="color:#cbd5e1;font-size:11px;margin:0;">© ${new Date().getFullYear()} Apala Bazar (RetailSetu). All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>`;

        await transporter.sendMail({
            from: `"Apala Bazar" <${process.env.EMAIL_USER || "shivkumarloharkar2002@gmail.com"}>`,
            to: userEmail,
            subject: `❌ Order Cancelled - #${orderId} | Apala Bazar`,
            html: htmlContent,
        });

        console.log(`📧 Order cancelled email sent to ${userEmail}`);
    } catch (error) {
        console.error("Error sending order cancelled email:", error.message);
    }
};
