"use client";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

const digits = (s: string) => s.replace(/\D/g, "").slice(0, 9);
const commas = (n?: number | null) => (n == null ? "" : n.toLocaleString("en-NG"));

/** A whole-number box that shows commas while typing, with ₦ in front for money. */
export function NumberBox({ value, onChange, money, ...rest }: { value?: number | null; onChange: (n?: number) => void; money?: boolean } & Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange">) {
  const box = <input {...rest} inputMode="numeric" autoComplete="off" value={commas(value)} onChange={(e) => { const d = digits(e.target.value); onChange(d ? Number(d) : undefined); }} />;
  return money ? <span className="money"><span aria-hidden="true">₦</span>{box}</span> : box;
}

/** Fetches the page again every minute while it is being looked at, so new orders show up by themselves. */
export function KeepFresh() {
  const router = useRouter();
  useEffect(() => {
    const look = () => { if (!document.hidden) router.refresh(); };
    const t = setInterval(look, 60_000);
    document.addEventListener("visibilitychange", look);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", look); };
  }, [router]);
  return null;
}

/** A button that asks before doing something that can't be undone. */
export function Confirm({ label, title, text, yes, onYes, className = "btn btn-ghost btn-danger" }: { label: string; title: string; text: string; yes: string; onYes: () => void; className?: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const close = () => dialog.current?.close();
  return (
    <>
      <button type="button" className={className} onClick={() => dialog.current?.showModal()}>{label}</button>
      <dialog ref={dialog} className="ask" aria-label={title} onClick={(e) => e.target === dialog.current && close()}>
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
          <div className="ask-row"><button type="button" className="btn btn-ghost" onClick={close}>Go back</button><button type="button" className="btn btn-red" onClick={() => { close(); onYes(); }}>{yes}</button></div>
        </div>
      </dialog>
    </>
  );
}
