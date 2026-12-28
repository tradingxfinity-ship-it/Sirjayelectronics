import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { db } from "@/lib/db";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  const [{ n }] = await db()`select count(*)::int as n from orders where status = 'new'`;
  return <div className="admin-in"><AdminNav fresh={n} /><main className="admin-main">{children}</main></div>;
}
