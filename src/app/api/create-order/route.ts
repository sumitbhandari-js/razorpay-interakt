import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";

export async function POST(req: Request) {
  try {
    const { fullName, email, phone } = await req.json();

    const amount = 9 * 100; // ₹9 in paise

    const resp = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Basic " + Buffer.from(`${process.env.RAZORPAY_KEY_ID}:${process.env.RAZORPAY_KEY_SECRET}`).toString("base64"),
      },
      body: JSON.stringify({
        amount,
        currency: "INR",
        receipt: `rcpt_${Date.now()}`,
        payment_capture: 1,
      }),
    });

    const order = await resp.json();

    const { db } = await connectToDatabase();
    await db.collection("orders").insertOne({
      fullName,
      email,
      phone,
      amount,
      razorpayOrderId: order.id,
      status: "created",
      createdAt: new Date(),
    });

    return NextResponse.json({
      orderId: order.id,
      amount,
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
