"use client";
import { useActionState } from "react";
import { changePassword, login } from "@/app/admin/actions";

export function LoginForm() {
  const [result, act, busy] = useActionState(login, {});
  return (
    <form action={act} className="fields">
      <label className="field">Email<input name="email" type="email" autoComplete="username" required /></label>
      <label className="field">Password<input name="password" type="password" autoComplete="current-password" required /></label>
      {result.error && <p className="note note-bad" role="alert">{result.error}</p>}
      <button className="btn btn-gold btn-big btn-wide" disabled={busy}>{busy ? "Logging in" : "Log in"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [result, act, busy] = useActionState(changePassword, {});
  return (
    <form action={act} className="fields">
      <label className="field">Current password<input name="now" type="password" autoComplete="current-password" required /></label>
      <label className="field">New password<input name="next" type="password" autoComplete="new-password" minLength={10} required /><small>At least 10 characters</small></label>
      {result.error && <p className="note note-bad" role="alert">{result.error}</p>}
      {result.ok && <p className="note" role="status">{result.ok}</p>}
      <button className="btn" disabled={busy}>{busy ? "Changing" : "Change password"}</button>
    </form>
  );
}
