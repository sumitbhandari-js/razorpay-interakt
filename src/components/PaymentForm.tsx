"use client";
import { useState } from "react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function PaymentForm() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);

  async function handlePay(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);

    const res = await fetch("/api/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName, email, phone }),
    });
    const data = await res.json();

    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    document.body.appendChild(script);

    script.onload = () => {
      const rzp = new window.Razorpay({
        key: data.key,
        amount: data.amount,
        currency: "INR",
        order_id: data.orderId,
        name: "Test Payment",
        handler: async (resp: any) => {
          await fetch("/api/verify-payment", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(resp),
          });
          alert("Payment success! WhatsApp confirmation sent.");
        },
      });

      rzp.on("payment.failed", async (resp: any) => {
        await fetch("/api/payment-failed", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ razorpay_order_id: resp.error.metadata.order_id, error: resp.error }),
        });
        alert("Payment failed. WhatsApp notification sent.");
      });

      rzp.open();
    };

    setLoading(false);
  }

  return (
    <section className="min-h-screen flex items-center justify-center bg-gray-50 py-4 sm:py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl w-full bg-white rounded-lg shadow-sm border border-gray-100">
        <div className="flex flex-col lg:flex-row">
          {/* Left Panel */}
          <div className="lg:w-1/2 p-8">
            {/* Heading and Info */}
            <div className="mb-8">
              <h1 className="text-2xl font-bold text-gray-900 mb-4">Hurry up!! You are just one step away</h1>
              <p className="text-gray-600 mb-4">
                Price for you: <span className="line-through"></span> ₹9🚀
              </p>

              {/* Creator Info */}
              <div className="flex flex-col md:flex-row items-start justify-between gap-8 p-6 bg-white rounded-lg shadow-lg">
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 rounded-full overflow-hidden shadow-md">
                    <img src="/gcralogo.jpeg" alt="Creator" className="w-full h-full object-cover" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-gray-900">Pawan</h2>
                    <p className="text-gray-500 text-sm">Finance Educator</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handlePay} className="max-w-md mx-auto p-6 shadow bg-white rounded">
              <h2 className="text-xl font-bold mb-4">Pay ₹9 🚀</h2>

              <input required placeholder="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} className="border p-2 w-full mb-2" />
              <input required type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} className="border p-2 w-full mb-2" />
              <input required placeholder="WhatsApp Number" value={phone} onChange={(e) => setPhone(e.target.value)} className="border p-2 w-full mb-2" />

              <button type="submit" disabled={loading} className="bg-blue-600 text-white py-2 px-4 rounded w-full">
                {loading ? "Processing..." : "Pay ₹9"}
              </button>
            </form>
          </div>

          {/* Right Panel */}
          <div className="lg:w-1/2 bg-gray-50 p-4 lg:p-8 rounded-lg lg:rounded-r-lg flex flex-col justify-between">
            {/* Banner Image */}
            <div className="relative aspect-square w-full mb-8">
              <img src="/profile.webp" alt="Workshop Banner" className="w-full h-full object-cover" />
            </div>

            {/* Workshop Details */}
            <div className="space-y-4 lg:space-y-6 flex-1">
              {/* Details */}
              <div>
                <h3 className="text-lg font-medium text-gray-900">Workshop Details</h3>
                <div className="mt-2 space-y-2 lg:space-y-3">
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="ml-2 text-sm lg:text-base text-gray-600">7 Sept (Sunday)</span>
                  </div>
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="ml-2 text-sm lg:text-base text-gray-600">1 PM</span>
                  </div>
                </div>
              </div>

              {/* Outcomes */}
              <div>
                <h3 className="text-lg font-medium text-gray-900">After the Webinar, You will</h3>
                <ul className="mt-2 space-y-2">
                  {["Be able to make Wealth Creation Plan", "Use right Approach to build Confidence", "Get Special Bonus only for Attendees"].map((text, idx) => (
                    <li key={idx} className="flex items-start">
                      <div className="flex-shrink-0 w-5">
                        <svg className="h-5 w-5 text-green-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <span className="ml-2 text-sm lg:text-base text-gray-600">{text}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Contact Info */}
              <div>
                <h3 className="text-lg font-medium text-gray-900">Contact Creator</h3>
                <div className="mt-2 space-y-2">
                  <div className="flex items-center">
                    <svg className="h-5 w-5 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                    <span className="ml-2 text-sm lg:text-base text-gray-600">info@greencandleresearch.com</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
