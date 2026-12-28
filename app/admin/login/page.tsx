import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { LoginForm } from "@/components/admin/AccountForms";
import { Logo } from "@/components/Logo";
import { currentAdmin } from "@/lib/admin";
import { dbOn } from "@/lib/db";

export const metadata: Metadata = { title: "Log in" };

export default async function Login() {
  await connection();
  // With no database there is nothing private to protect, only samples.
  if (!dbOn || (await currentAdmin())) redirect("/admin");
  return (
    <main className="login">
      <Logo />
      <div className="login-box">
        <h1>Run the shop</h1>
        <LoginForm />
      </div>
    </main>
  );
}
