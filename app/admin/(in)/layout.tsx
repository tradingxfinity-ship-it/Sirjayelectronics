import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { newOrderCount } from "@/lib/admin-data";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="admin-in"><AdminNav fresh={await newOrderCount()} /><main className="admin-main">{children}</main></div>;
}
