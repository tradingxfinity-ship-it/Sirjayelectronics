import type { Metadata } from "next";
import { dbOn } from "@/lib/db";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };
export default function CheckoutPage() {
  return <CheckoutForm saves={dbOn} />;
}
