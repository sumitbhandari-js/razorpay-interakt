import { NextResponse } from "next/server";
import Razorpay from "razorpay";
import crypto from "crypto";
import connectDB from "@/lib/mongodb";
import Order from "@/lib/models/Order";
import sendWhatsAppMessage from "@/lib/interakt";

export async function POST(req: Request) {
  try {
    await connectDB();

    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = await req.json();

    // Find the order
    const order = await Order.findOne({ razorpayOrderId: razorpay_order_id });

    if (!order) {
      return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    }

    // Generate signature
    const sign = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!)
      .update(razorpay_order_id + "|" + razorpay_payment_id)
      .digest("hex");

    if (sign === razorpay_signature) {
      order.status = "success";
      order.razorpayPaymentId = razorpay_payment_id;
      await order.save();

      // Send WhatsApp success message
      await sendWhatsAppMessage(order.whatsapp, `✅ Payment Successful! Thank you ${order.fullName}.`);

      return NextResponse.json({ success: true, message: "Payment verified successfully" });
    } else {
      return NextResponse.json({ success: false, message: "Invalid signature" }, { status: 400 });
    }
  } catch (error) {
    console.error("Verify Payment Error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
