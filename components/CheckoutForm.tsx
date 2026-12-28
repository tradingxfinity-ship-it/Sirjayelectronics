"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { clearCart, deliveryState, lastOrder, subtotal, useCart, useReady } from "@/lib/cart";
import { deliveryFor, naira, states, storeConfig } from "@/lib/store-config";
import { EmptyCart } from "./CartView";
import { OrderLines } from "./OrderPlaced";

const methods = [
  { id: "card", icon: "M2.5 5.5h19v13h-19zM2.5 9.5h19M6 15h4", label: "Card", note: "Mastercard, Visa or Verve" },
  { id: "transfer", icon: "M3 9.5 12 4l9 5.5zM5.5 9.5v8M10 9.5v8M14 9.5v8M18.500 9.5v8M3 20h18", label: "Bank transfer", note: "Pay into an account number we show you" },
  { id: "ussd", icon: "M9 3 7 21M17 3l-2 18M3.500 8.500h17.500M3 15.500h17.500", label: "USSD", note: "Dial a code from your bank" },
  ...(storeConfig.payOnDelivery ? [{ id: "delivery", icon: "M2 6h12v11H2zM14 10h4.500l3.500 3.500V17h-8M6.500 19.500h.01M17.500 19.500h.01", label: "Pay on delivery", note: "Pay when it arrives" }] : []),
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

  if (!ready || placing) return <main><div className="banner cart-top"><div className="wrap"><h1>Checkout</h1></div></div><div className="loading" /></main>;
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
    lastOrder.set({ lines, state, method: methods.find((m) => m.id === data.get("method"))!.label });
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

  const total = naira(goods + (delivery?.fee ?? 0));
  return (
    <main>
      <div className="banner cart-top">
        <div className="wrap"><h1>Checkout</h1><Link href="/cart" className="cart-clear">Edit cart</Link></div>
      </div>
      <form className="wrap cart" ref={form} onSubmit={submit} noValidate>
        <div className="cart-main sheet checkout-fields">
          <section>
            <h2>Who is it for?</h2>
            {field("name", "Full name", { autoComplete: "name" })}
            <div className="two">
              {field("phone", "Phone number", { type: "tel", autoComplete: "tel", placeholder: "0803 123 4567" })}
              {field("email", "Email", { type: "email", autoComplete: "email" })}
            </div>
          </section>
          <section>
            <h2>Where should we bring it?</h2>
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
            <h2>How do you want to pay?</h2>
            <div className="methods" role="radiogroup" aria-label="Payment method">
              {methods.map((m, i) => (
                <label key={m.id}>
                  <svg viewBox="0 0 24 24" aria-hidden="true"><path d={m.icon} /></svg>
                  <span><b>{m.label}</b>{m.note}</span>
                  <input type="radio" name="method" value={m.id} defaultChecked={i === 0} />
                </label>
              ))}
            </div>
          </section>
        </div>
        <aside className="cart-sum">
          <h2>Your order</h2>
          <OrderLines lines={lines} />
          <dl aria-live="polite">
            <div><dt>Subtotal</dt><dd>{naira(goods)}</dd></div>
            <div><dt>Delivery{delivery && <small>{delivery.days}</small>}</dt><dd>{delivery ? naira(delivery.fee) : "Choose a state"}</dd></div>
            <div className="total"><dt>Total</dt><dd>{total}</dd></div>
          </dl>
          <button className="btn btn-gold btn-wide btn-big">Place order</button>
          {!storeConfig.live && <p className="sum-note">Preview only. You won’t be charged and nothing will be sent.</p>}
        </aside>
        <div className="cart-bar cart-bar-low">
          <p><small>{delivery ? "Total" : "Total before delivery"}</small><b>{total}</b></p>
          <button className="btn btn-gold">Place order</button>
        </div>
      </form>
    </main>
  );
}
