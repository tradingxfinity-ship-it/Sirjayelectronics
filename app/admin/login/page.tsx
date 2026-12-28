import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { LoginForm } from "@/components/admin/AccountForms";
import { Logo } from "@/components/Logo";
import { currentAdmin } from "@/lib/admin";
import { dbOn } from "@/lib/db";

export const metadata: Metadata = { title: "Log in" };

export default async function Login() {
  if (await currentAdmin()) redirect("/admin");
  return (
    <main className="login">
      <Logo />
      <div className="login-box">
        <h1>Run the shop</h1>
        {dbOn ? <LoginForm /> : <p>The dashboard isn’t connected to a database yet. Once it is, you can log in here.</p>}
      </div>
    </main>
  );
}
