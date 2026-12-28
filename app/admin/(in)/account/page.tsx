import type { Metadata } from "next";
import Link from "next/link";
import { PasswordForm } from "@/components/admin/AccountForms";
import { requireAdmin } from "@/lib/admin";
import { dbOn } from "@/lib/db";
import { logout } from "../../actions";

export const metadata: Metadata = { title: "Account" };

export default async function Account() {
  const { email } = await requireAdmin();
  return (
    <>
      <header className="admin-head"><h1>Account</h1></header>
      <ul className="panel links on-phone">
        <li><Link href="/admin/delivery">Delivery fees</Link></li>
        <li><Link href="/" target="_blank">View the shop</Link></li>
      </ul>
      {dbOn ? <><section className="panel pad narrow"><h2>Change your password</h2><PasswordForm /></section>
      <form action={logout} className="sign-out"><p>Logged in as {email}</p><button className="btn btn-ghost">Log out</button></form></> : <p className="panel pad narrow quiet">Your login and password will be managed here once the database is connected.</p>}
    </>
  );
}
