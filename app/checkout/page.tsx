import type { Metadata } from "next";
import { CheckoutForm } from "@/components/CheckoutForm";

export const metadata: Metadata = { title: "Checkout" };
export default function CheckoutPage() {
  return <main className="wrap page"><h1>Checkout</h1><CheckoutForm /></main>;
}
