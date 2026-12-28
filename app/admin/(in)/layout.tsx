import { AdminNav } from "@/components/admin/AdminNav";
import { requireAdmin } from "@/lib/admin";
import { newOrderCount } from "@/lib/admin-data";
import { dbOn } from "@/lib/db";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  return <div className="admin-in"><AdminNav fresh={await newOrderCount()} /><main className="admin-main">{!dbOn && <p className="sample-note"><b>Sample view.</b> Look around freely. The orders are made up, and changes aren’t saved yet.</p>}{children}</main></div>;
}
