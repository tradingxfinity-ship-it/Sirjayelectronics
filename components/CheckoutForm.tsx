"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { clearCart, deliveryState, lineId, subtotal, unitPrice, useCart, useReady } from "@/lib/cart";
import { getProduct } from "@/lib/products";
import { deliveryFor, naira, states, storeConfig } from "@/lib/store-config";
import { EmptyCart } from "./CartView";

const methods = [
  { id: "card", label: "Card", note: "Mastercard, Visa or Verve" },
  { id: "transfer", label: "Bank transfer", note: "Pay into an account number we show you" },
  { id: "ussd", label: "USSD", note: "Dial a code from your bank" },
  ...(storeConfig.payOnDelivery ? [{ id: "delivery", label: "Pay on delivery", note: "Pay when it arrives" }] : []),
];

const checks: Record<string, (v: string) => string | false> = {
  name: (v) => !v && "Enter your full name",
  phone: (v) => !/^(\+?234|0)[789]\d{9}$/.test(v.replace(/[\s-]/g, "")) && "Enter a Nigerian mobile number, such as 0803 123 4567",
  email: (v) => !/^\S+@\S+\.\S+$/.test(v) && "Enter an email address, such as name@example.com",
  state: (v) => !v && "Choose your state",
  city: (v) => !v && "Enter your city or town",
  address: (v) => !v && "Enter your street address",
};

export function CheckoutForm() {
  const lines = useCart();
  const ready = useReady();
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [state, setState] = useState(deliveryState.get);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [placing, setPlacing] = useState(false);

  if (!ready || placing) return <main className="wrap page"><h1>Checkout</h1><div className="loading" /></main>;
  if (!lines.length) return <EmptyCart />;

  const delivery = deliveryFor(state);
  const goods = subtotal(lines);

  function check(name: string, value: string) {
    const message = checks[name]?.(value.trim()) || "";
    setErrors((e) => ({ ...e, [name]: message }));
    return message;
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const bad = Object.keys(checks).filter((n) => check(n, String(data.get(n) ?? "")));
    if (bad.length) {
      (form.current?.elements.namedItem(bad[0]) as HTMLElement | null)?.focus();
      return;
    }
    // Payment goes here (Paystack or Flutterwave). Until then nothing is sent or stored.
    setPlacing(true);
    router.push("/checkout/complete");
    clearCart();
  }

  const field = (name: string, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="field">
      {label}
      <input name={name} aria-invalid={!!errors[name]} aria-describedby={errors[name] ? `${name}-error` : undefined}
        onBlur={(e) => e.target.value && check(name, e.target.value)}
        onChange={(e) => errors[name] && check(name, e.target.value)} {...props} />
      {errors[name] && <span className="error" id={`${name}-error`}>{errors[name]}</span>}
    </label>
  );

  return (
    <main className="wrap page">
    <h1>Checkout</h1>
    <form className="split" ref={form} onSubmit={submit} noValidate>
      <div className="checkout-fields">
        <section>
          <h2>Contact</h2>
          {field("name", "Full name", { autoComplete: "name" })}
          <div className="two">
            {field("phone", "Phone number", { type: "tel", autoComplete: "tel" })}
            {field("email", "Email", { type: "email", autoComplete: "email" })}
          </div>
        </section>
        <section>
          <h2>Delivery address</h2>
          <div className="two">
            <label className="field">
              State
              <select name="state" value={state} aria-invalid={!!errors.state} aria-describedby={errors.state ? "state-error" : undefined}
                onChange={(e) => { setState(e.target.value); deliveryState.set(e.target.value); check("state", e.target.value); }}>
                <option value="">Choose a state</option>
                {states.map((s) => <option key={s}>{s}</option>)}
              </select>
              {errors.state && <span className="error" id="state-error">{errors.state}</span>}
            </label>
            {field("city", "City or town", { autoComplete: "address-level2" })}
          </div>
          {field("address", "Street address", { autoComplete: "street-address" })}
          {field("landmark", "Nearest landmark (optional)")}
        </section>
        <section>
          <h2>Payment</h2>
          <div className="methods" role="radiogroup" aria-label="Payment method">
            {methods.map((m, i) => (
              <label key={m.id}>
                <input type="radio" name="method" value={m.id} defaultChecked={i === 0} />
                <span><b>{m.label}</b>{m.note}</span>
              </label>
            ))}
          </div>
        </section>
      </div>
      <aside className="summary">
        <h2>Your order</h2>
        <ul className="mini-lines">
          {lines.map((l) => (
            <li key={lineId(l)}>
              <span>{l.qty} × {getProduct(l.slug)!.name}<small>{[l.color, l.option].filter(Boolean).join(", ")}</small></span>
              <span>{naira(unitPrice(l) * l.qty)}</span>
            </li>
          ))}
        </ul>
        <dl aria-live="polite">
          <div><dt>Subtotal</dt><dd>{naira(goods)}</dd></div>
          <div><dt>Delivery{delivery && <small>{delivery.days}</small>}</dt><dd>{delivery ? naira(delivery.fee) : "Choose a state"}</dd></div>
          <div className="total"><dt>Total</dt><dd>{naira(goods + (delivery?.fee ?? 0))}</dd></div>
        </dl>
        <button className="btn btn-gold btn-wide">Place order</button>
        {!storeConfig.live && <p className="muted">Preview only. You won’t be charged and nothing will be sent.</p>}
      </aside>
    </form>
    </main>
  );
}
