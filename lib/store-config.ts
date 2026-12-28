import type { Delivery } from "./products";

// Shop-wide choices that are waiting on the client. Change them here.
export const storeConfig = {
  // Not confirmed by the client yet. Set to true to show it at checkout.
  payOnDelivery: false,
  // False while products, prices and payments are placeholders.
  live: false,
};

// Sample delivery fees in naira. They fill a new database; after that the admin dashboard changes them.
const zones: { fee: number; days: string; states: string[] }[] = [
  { fee: 3000, days: "1 to 2 working days", states: ["Lagos"] },
  { fee: 4500, days: "2 to 3 working days", states: ["Ekiti", "Ogun", "Ondo", "Osun", "Oyo"] },
  { fee: 5500, days: "3 to 4 working days", states: ["Abia", "Akwa Ibom", "Anambra", "Bayelsa", "Cross River", "Delta", "Ebonyi", "Edo", "Enugu", "FCT Abuja", "Imo", "Kwara", "Rivers"] },
  { fee: 7000, days: "4 to 6 working days", states: ["Adamawa", "Bauchi", "Benue", "Borno", "Gombe", "Jigawa", "Kaduna", "Kano", "Katsina", "Kebbi", "Kogi", "Nasarawa", "Niger", "Plateau", "Sokoto", "Taraba", "Yobe", "Zamfara"] },
];

export const sampleDelivery: Delivery[] = zones
  .flatMap((z) => z.states.map((state) => ({ state, fee: z.fee, days: z.days })))
  .sort((a, b) => a.state.localeCompare(b.state));

export function naira(amount: number) {
  return "₦" + amount.toLocaleString("en-NG");
}
