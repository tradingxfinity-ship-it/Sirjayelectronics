import type { Metadata } from "next";
import { OrderPlaced } from "@/components/OrderPlaced";

export const metadata: Metadata = { title: "Order placed" };
export default function Complete() {
  return <OrderPlaced />;
}
