export type Category = "phones" | "accessories" | "gadgets" | "electronics";

export type Color = {
  name: string;
  hex: string;
  /** Any ordinary photo, shown as a square on cards and product pages. */
  image: string;
  /** Optional photo with the background removed, only for featured spots such as the house section. */
  cutout?: string;
};

export type Product = {
  slug: string;
  name: string;
  brand: string;
  category: Category;
  /** One of `types` below. */
  type: string;
  price: number;
  /** Old price. Set it to put the product in the deals section. */
  was?: number;
  /** How many are left. Leave it out when nobody is counting; 0 shows as sold out. */
  stock?: number;
  /** Backdrop colour behind the photo. */
  tint: string;
  colors: Color[];
  options?: { label: string; add: number }[];
  optionName?: string;
  /** Shown on the product page when set, e.g. "New" or "UK used". */
  condition?: string;
  /** Other words shoppers search for, e.g. "fridge freezer". */
  keywords?: string;
  summary: string;
  /** Up to three headline facts for the product page. */
  facts: [string, string][];
  specs: [string, string][];
};

export type Delivery = { state: string; fee: number; days: string };
export type Catalogue = { products: Product[]; delivery: Delivery[] };

export const categories: { slug: Category; name: string; blurb: string; /** Cut-out picture. */ face: string }[] = [
  { slug: "phones", name: "Phones", blurb: "iPhones and Android, from everyday to flagship.", face: "galaxy-s25-ultra" },
  { slug: "accessories", name: "Accessories", blurb: "Chargers, cables, cases and power banks.", face: "usb-c-cable" },
  { slug: "gadgets", name: "Gadgets", blurb: "Laptops, watches, sound and gaming.", face: "oraimo-boompop-pro-gold" },
  { slug: "electronics", name: "Electronics", blurb: "TVs, washing machines, fridges and ACs.", face: "washing-machine" },
];

/** What a product is. It decides the category, and is the Type filter in the shop. */
export const types: { slug: string; name: string; category: Category; /** What its versions differ by, when the product doesn’t say. */ option: string }[] = [
  { slug: "phones", name: "Phones", category: "phones", option: "Storage" },
  { slug: "laptops", name: "Laptops", category: "gadgets", option: "Storage" },
  { slug: "tablets", name: "Tablets", category: "gadgets", option: "Storage" },
  { slug: "tvs", name: "TVs", category: "electronics", option: "Screen size" },
  { slug: "audio", name: "Audio", category: "gadgets", option: "Version" },
  { slug: "fridges", name: "Fridges", category: "electronics", option: "Capacity" },
  { slug: "washers", name: "Washing machines", category: "electronics", option: "Wash load" },
  { slug: "cooling", name: "ACs and fans", category: "electronics", option: "Power" },
  { slug: "generators", name: "Generators", category: "electronics", option: "Power" },
  { slug: "power-stations", name: "Power stations", category: "electronics", option: "Power" },
  { slug: "microwaves", name: "Microwaves", category: "electronics", option: "Capacity" },
  { slug: "watches-games", name: "Watches and gaming", category: "gadgets", option: "Size" },
  { slug: "phone-accessories", name: "Phone accessories", category: "accessories", option: "Version" },
  { slug: "other-accessories", name: "Other accessories", category: "accessories", option: "Size" },
  { slug: "other-gadgets", name: "Other gadgets", category: "gadgets", option: "Version" },
  { slug: "other-electronics", name: "Other electronics", category: "electronics", option: "Version" },
];

/** Smaller shop pages made of a few types, such as /shop/televisions. */
export const collections: { slug: string; name: string; blurb: string; types: string[] }[] = [
  { slug: "televisions", name: "Televisions", blurb: "Smart TVs for the bedroom and the parlour.", types: ["tvs"] },
  { slug: "appliances", name: "Appliances", blurb: "Washing machines, fridges, ACs, fans and microwaves.", types: ["fridges", "washers", "cooling", "microwaves"] },
  { slug: "laptops", name: "Laptops", blurb: "For work, school and everything after.", types: ["laptops"] },
  { slug: "audio", name: "Audio", blurb: "Headphones, speakers and earbuds.", types: ["audio"] },
];

export const percentOff = (p: Product) => (p.was ? Math.round((1 - p.price / p.was) * 100) : 0);
export const soldOut = (p: Product) => p.stock === 0;

/** Finds each product by its address name, leaving out any the shop no longer sells. */
export const pickFrom = (list: Product[], slugs: string[]) => slugs.flatMap((s) => list.find((p) => p.slug === s) ?? []);

/** The named products first, then others from the pool, so a row stays full when one is removed from the shop. */
export function fill(list: Product[], slugs: string[], count: number, pool: (p: Product) => boolean) {
  const first = pickFrom(list, slugs);
  return [...first, ...list.filter((p) => pool(p) && !first.includes(p))].slice(0, count);
}
