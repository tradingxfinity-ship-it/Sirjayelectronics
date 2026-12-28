import type { Metadata } from "next";
import { DeliveryFees } from "@/components/admin/DeliveryFees";
import { requireAdmin } from "@/lib/admin";
import { deliveryFees } from "@/lib/admin-data";

export const metadata: Metadata = { title: "Delivery fees" };

export default async function DeliveryPage() {
  await requireAdmin();
  const list = await deliveryFees();
  return (
    <>
      <header className="admin-head"><h1>Delivery fees</h1><p>Tick the states you want to change, then set their fee together.</p></header>
      <DeliveryFees list={list} />
    </>
  );
}
