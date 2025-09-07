import PaymentForm from "@/components/PaymentForm";
import Script from "next/script";

export default function Home() {
  return (
    <div className="">
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="beforeInteractive" />
      <PaymentForm />
    </div>
  );
}
