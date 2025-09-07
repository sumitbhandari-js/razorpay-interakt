import { NextResponse } from "next/server";
import connectDB from "@/lib/mongodb";
import Order from "@/lib/mongodb";
import sendWhatsAppMessage from "@/lib/interakt";

export async function POST(req: Request) {
  try {
    await connectDB();

    const { orderId } = await req.json();

    const order = await Order.findOne({ razorpayOrderId: orderId });

    if (!order) {
      return NextResponse.json({ success: false, message: "Order not found" }, { status: 404 });
    }

    order.status = "failed";
    await order.save();

    // Send WhatsApp failed message
    await sendWhatsAppMessage(order.whatsapp, `❌ Payment Failed! Hi ${order.fullName}, please try again.`);

    return NextResponse.json({ success: true, message: "Payment failure handled" });
  } catch (error) {
    console.error("Payment Failed Error:", error);
    return NextResponse.json({ success: false, message: "Server error" }, { status: 500 });
  }
}
