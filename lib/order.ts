// Shared by the checkout form and the server, which checks everything again.
export const checks: Record<string, (v: string) => string | false> = {
  name: (v) => !v && "Enter your full name",
  phone: (v) => !/^(\+?234|0)[789]\d{9}$/.test(v.replace(/[\s-]/g, "")) && "Enter a Nigerian mobile number, such as 0803 123 4567",
  email: (v) => !/^\S+@\S+\.\S+$/.test(v) && "Enter an email address, such as name@example.com",
  state: (v) => !v && "Choose your state",
  city: (v) => !v && "Enter your city or town",
  address: (v) => !v && "Enter your street address",
};

export type OrderLine = { slug: string; name: string; color: string; option?: string; qty: number; price: number; image: string };
export const steps = ["new", "packed", "sent", "delivered"] as const;
export type Status = (typeof steps)[number] | "cancelled";
export type Order = {
  id: number; created_at: Date; status: Status; paid_at: Date | null; name: string; phone: string; email: string;
  state: string; city: string; address: string; landmark: string; method: string; lines: OrderLine[]; goods: number; delivery_fee: number; total: number;
};
