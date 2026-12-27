// Sample catalogue. Prices, deals and specs are placeholders until the client
// supplies the real list. Photos are free Unsplash stand-ins, see CREDITS.md.

export type Category = "phones" | "accessories" | "gadgets" | "electronics";

export type Color = {
  name: string;
  hex: string;
  /** Any ordinary photo, shown as a square on cards and product pages. */
  image: string;
  /** Optional photo with the background removed, only for featured spots such as the hero. */
  cutout?: string;
};

export type Product = {
  slug: string;
  name: string;
  brand: string;
  category: Category;
  price: number;
  /** Old price. Set it to put the product in the deals section. */
  was?: number;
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
  /** Three headline facts for the product page. */
  facts: [string, string][];
  specs: [string, string][];
};

export const categories: { slug: Category; name: string; blurb: string; face: string }[] = [
  { slug: "phones", name: "Phones", blurb: "iPhones and Android, from everyday to flagship.", face: "galaxy-s25-ultra" },
  { slug: "accessories", name: "Accessories", blurb: "Chargers, cables, cases and power banks.", face: "usb-c-cable" },
  { slug: "gadgets", name: "Gadgets", blurb: "Laptops, watches, sound and gaming.", face: "sony-wh-1000xm5" },
  { slug: "electronics", name: "Electronics", blurb: "TVs, washing machines, fridges and ACs.", face: "washing-machine-7kg" },
];

/** Smaller shop pages inside a category, such as /shop/televisions. */
export const collections: { slug: string; name: string; blurb: string; face: string; items: string[] }[] = [
  { slug: "televisions", name: "Televisions", blurb: "Smart TVs for the bedroom and the parlour.", face: "smart-tv-65", items: ["smart-tv-65", "smart-tv-55", "smart-tv-43"] },
  { slug: "appliances", name: "Appliances", blurb: "Washing machines, fridges, ACs, fans and microwaves.", face: "fridge-side-by-side", items: ["washing-machine-7kg", "fridge-side-by-side", "split-ac", "fridge-freezer", "microwave", "table-fan", "fridge-single-door", "fridge-double-door", "washing-machine-twin-tub", "washing-machine-12kg", "tower-ac", "microwave-42l"] },
  { slug: "laptops", name: "Laptops", blurb: "For work, school and everything after.", face: "macbook-air-13", items: ["macbook-air-13", "macbook-pro-14", "dell-laptop"] },
  { slug: "audio", name: "Audio", blurb: "Headphones, speakers and earbuds.", face: "sony-wh-1000xm5", items: ["sony-wh-1000xm5", "sony-wireless-headphones", "jbl-flip", "galaxy-buds"] },
];

/** What a product is, for the Type filter. Every product belongs to one. */
export const types: { slug: string; name: string; items: string[] }[] = [
  { slug: "phones", name: "Phones", items: ["iphone-16-pro-max", "galaxy-s25-ultra", "iphone-16", "pixel-9-pro-xl", "xiaomi-15", "infinix-note-40-pro", "tecno-spark-20-pro"] },
  { slug: "laptops", name: "Laptops and tablets", items: ["macbook-air-13", "macbook-pro-14", "dell-laptop", "ipad-pro"] },
  { slug: "tvs", name: "TVs", items: ["smart-tv-65", "smart-tv-55", "smart-tv-43"] },
  { slug: "audio", name: "Audio", items: ["sony-wh-1000xm5", "sony-wireless-headphones", "jbl-flip", "galaxy-buds"] },
  { slug: "fridges", name: "Fridges", items: ["fridge-side-by-side", "fridge-freezer", "fridge-single-door", "fridge-double-door"] },
  { slug: "washers", name: "Washing machines", items: ["washing-machine-7kg", "washing-machine-twin-tub", "washing-machine-12kg"] },
  { slug: "cooling", name: "ACs and fans", items: ["split-ac", "tower-ac", "table-fan", "desk-fan"] },
  { slug: "power-stations", name: "Power stations", items: ["itel-power-tank", "bluetti-ac50b", "ecoflow-delta-3-1500", "jackery-explorer-2000", "bluetti-ac200pl"] },
  { slug: "microwaves", name: "Microwaves", items: ["microwave", "microwave-42l"] },
  { slug: "watches-games", name: "Watches and gaming", items: ["apple-watch", "dualsense"] },
  { slug: "phone-accessories", name: "Phone accessories", items: ["fast-charger-67w", "power-bank-10000", "usb-c-cable", "magsafe-clear-case"] },
];

const shots = (file: string) => ({ image: `/squares/${file}.webp`, cutout: `/products/${file}.webp` });
const mint = "#cfe9dc", sand = "#f1e2bd", sky = "#cfe0f3", blush = "#f3d6cd", stone = "#dfe3e0", lilac = "#dcd8f0";

export const products: Product[] = [
  { slug: "iphone-16-pro-max", name: "iPhone 16 Pro Max", brand: "Apple", category: "phones", price: 2150000, tint: sand,
    colors: [{ name: "Natural Titanium", hex: "#a79a8b", ...shots("iphone-16-pro-max") }, { name: "White Titanium", hex: "#e6e5e1", ...shots("iphone-16-pro-max-white") }],
    options: [{ label: "256GB", add: 0 }, { label: "512GB", add: 320000 }],
    summary: "Apple’s largest iPhone 16, with a titanium frame and a 5x telephoto camera.",
    facts: [["6.9-inch", "OLED screen"], ["48MP", "main camera"], ["A18 Pro", "chip"]],
    specs: [["Screen", "6.9-inch OLED, 120Hz"], ["Chip", "A18 Pro"], ["Cameras", "48MP main, 48MP ultra wide, 12MP 5x telephoto"], ["Frame", "Titanium"], ["Charging port", "USB-C"], ["Size", "163 × 77.6 × 8.3 mm"]] },
  { slug: "galaxy-s25-ultra", name: "Galaxy S25 Ultra", brand: "Samsung", category: "phones", price: 1820000, was: 1950000, tint: sky,
    colors: [{ name: "Titanium Gray", hex: "#a3a79c", ...shots("galaxy-s25-ultra") }],
    options: [{ label: "256GB", add: 0 }, { label: "512GB", add: 210000 }],
    summary: "Samsung’s flagship, with a 200MP camera and a built-in S Pen.",
    facts: [["200MP", "main camera"], ["6.9-inch", "AMOLED screen"], ["5,000mAh", "battery"]],
    specs: [["Screen", "6.9-inch AMOLED, 120Hz"], ["Memory", "12GB RAM"], ["Main camera", "200MP"], ["Battery", "5,000mAh"], ["SIM", "Dual SIM"], ["Size", "162.8 × 77.6 × 8.2 mm"]] },
  { slug: "iphone-16", name: "iPhone 16", brand: "Apple", category: "phones", price: 1290000, tint: lilac,
    colors: [{ name: "Ultramarine", hex: "#6f97ec", ...shots("iphone-16-ultramarine") }, { name: "Black", hex: "#34393a", ...shots("iphone-16-black") }],
    options: [{ label: "128GB", add: 0 }, { label: "256GB", add: 180000 }],
    summary: "The standard iPhone 16. Compact, quick, and easy to use one-handed.",
    facts: [["6.1-inch", "OLED screen"], ["48MP", "main camera"], ["A18", "chip"]],
    specs: [["Screen", "6.1-inch OLED, 60Hz"], ["Chip", "A18"], ["Main camera", "48MP"], ["Charging port", "USB-C"], ["Size", "147.6 × 71.6 × 7.8 mm"]] },
  { slug: "pixel-9-pro-xl", name: "Pixel 9 Pro XL", brand: "Google", category: "phones", price: 1420000, tint: stone,
    colors: [{ name: "Obsidian", hex: "#3a3c3b", ...shots("pixel-9-pro-xl") }],
    options: [{ label: "128GB", add: 0 }, { label: "256GB", add: 130000 }],
    summary: "Google’s biggest Pixel 9, known for dependable photos in any light.",
    facts: [["50MP", "main camera"], ["16GB", "memory"], ["5,060mAh", "battery"]],
    specs: [["Screen", "6.8-inch OLED, 120Hz"], ["Chip", "Tensor G4"], ["Memory", "16GB RAM"], ["Main camera", "50MP"], ["Battery", "5,060mAh"]] },
  { slug: "xiaomi-15", name: "Xiaomi 15", brand: "Xiaomi", category: "phones", price: 1080000, tint: blush,
    colors: [{ name: "Titanium", hex: "#8d8684", ...shots("xiaomi-15") }],
    summary: "A compact flagship with a bright screen and a long-lasting battery.",
    facts: [["6.36-inch", "OLED screen"], ["12GB", "memory"], ["5,240mAh", "battery"]],
    specs: [["Screen", "6.36-inch OLED, 120Hz"], ["Memory", "12GB RAM"], ["Storage", "256GB"], ["Main camera", "50MP"], ["Battery", "5,240mAh"]] },
  { slug: "infinix-note-40-pro", name: "Note 40 Pro", brand: "Infinix", category: "phones", price: 315000, was: 365000, tint: mint,
    colors: [{ name: "Titan Gold", hex: "#d9cf97", ...shots("infinix-note-40-pro") }],
    summary: "A curved AMOLED screen and a 108MP camera at a mid-range price.",
    facts: [["108MP", "main camera"], ["120Hz", "AMOLED screen"], ["5,000mAh", "battery"]],
    specs: [["Screen", "6.78-inch AMOLED, 120Hz"], ["Memory", "8GB RAM"], ["Storage", "256GB"], ["Main camera", "108MP"], ["Battery", "5,000mAh"], ["SIM", "Dual SIM"]] },
  { slug: "tecno-spark-20-pro", name: "Spark 20 Pro", brand: "Tecno", category: "phones", price: 238000, tint: sand,
    colors: [{ name: "Glossy Blue", hex: "#a9cfdf", ...shots("tecno-spark-20-pro") }],
    summary: "Plenty of storage, a smooth screen and a full-day battery for less.",
    facts: [["108MP", "main camera"], ["256GB", "storage"], ["5,000mAh", "battery"]],
    specs: [["Screen", "6.78-inch, 120Hz"], ["Memory", "8GB RAM"], ["Storage", "256GB"], ["Main camera", "108MP"], ["Battery", "5,000mAh"], ["SIM", "Dual SIM"]] },

  { slug: "power-bank-10000", name: "10,000mAh power bank", brand: "Gomi", category: "accessories", price: 28000, was: 35000, tint: lilac,
    colors: [{ name: "Marble", hex: "#bcc3e6", ...shots("power-bank-marble") }, { name: "Silver", hex: "#b9bebf", ...shots("power-bank") }],
    summary: "Slips into a pocket and charges two devices at once.",
    facts: [["10,000mAh", "capacity"], ["2", "ports"], ["USB-C", "in and out"]],
    specs: [["Capacity", "10,000mAh"], ["Ports", "USB-C and USB-A"]] },
  { slug: "fast-charger-67w", name: "67W fast charger", brand: "Xiaomi", category: "accessories", price: 24000, tint: blush,
    colors: [{ name: "White", hex: "#eceeed", ...shots("charger") }],
    summary: "Quick wall charging for phones and small laptops.",
    facts: [["67W", "output"], ["USB", "port"], ["2-pin", "plug"]],
    specs: [["Output", "67W"], ["Plug", "Two-pin, needs an adapter for three-pin sockets"]] },
  { slug: "usb-c-cable", name: "Braided USB-C cable", brand: "Baseus", category: "accessories", price: 9500, tint: sand,
    colors: [{ name: "Black and gold", hex: "#2f2f2f", ...shots("usb-c-cable") }],
    summary: "Tough braided cable with metal ends that won’t fray at the neck.",
    facts: [["5Gbps", "data speed"], ["USB-C", "both ends"], ["Braided", "sleeve"]],
    specs: [["Ends", "USB-C to USB-C"], ["Data", "5Gbps"], ["Sleeve", "Braided"]] },
  { slug: "magsafe-clear-case", name: "Clear MagSafe case", brand: "Spigen", category: "accessories", price: 22000, tint: mint,
    colors: [{ name: "Clear", hex: "#dbe5ea", ...shots("magsafe-case") }],
    summary: "Shows the phone’s colour, protects its corners and snaps to magnetic chargers.",
    facts: [["MagSafe", "ready"], ["Clear", "hard back"], ["Raised", "camera edge"]],
    specs: [["Fits", "iPhone 17 Pro"], ["Magnets", "Works with MagSafe chargers"]] },

  { slug: "sony-wh-1000xm5", name: "WH-1000XM5", brand: "Sony", category: "gadgets", keywords: "headphones headset sound audio", price: 415000, was: 465000, tint: sand,
    colors: [{ name: "Black", hex: "#2b2b2c", ...shots("sony-xm5") }],
    summary: "Over-ear headphones that hush the generator next door.",
    facts: [["30 hours", "battery"], ["8", "noise-cancelling mics"], ["250g", "weight"]],
    specs: [["Battery", "Up to 30 hours"], ["Noise cancelling", "Yes"], ["Weight", "250g"], ["Connection", "Bluetooth and 3.5mm cable"]] },
  { slug: "sony-wireless-headphones", name: "Wireless headphones", brand: "Sony", category: "gadgets", keywords: "headset bluetooth sound audio", price: 145000, tint: sky,
    colors: [{ name: "Navy", hex: "#1f2740", ...shots("sony-navy") }],
    summary: "Comfortable over-ear headphones for calls, music and films.",
    facts: [["Over-ear", "fit"], ["Bluetooth", "wireless"], ["USB-C", "charging"]],
    specs: [["Fit", "Over-ear"], ["Connection", "Bluetooth"], ["Charging", "USB-C"]] },
  { slug: "galaxy-buds", name: "Galaxy Buds", brand: "Samsung", category: "gadgets", keywords: "earbuds earphones airpods sound audio", price: 98000, tint: sky,
    colors: [{ name: "White", hex: "#e4e4e4", ...shots("galaxy-buds") }],
    summary: "Small wireless earbuds in a case that disappears into a pocket.",
    facts: [["Wireless", "earbuds"], ["USB-C", "charging case"], ["Silicone", "tips"]],
    specs: [["Fit", "Silicone tips"], ["Charging", "USB-C case"], ["Connection", "Bluetooth"]] },
  { slug: "apple-watch", name: "Apple Watch", brand: "Apple", category: "gadgets", price: 395000, tint: blush,
    colors: [{ name: "Midnight", hex: "#26292d", ...shots("apple-watch") }],
    options: [{ label: "40mm", add: 0 }, { label: "44mm", add: 45000 }], optionName: "Case size",
    summary: "Tracks workouts and sleep, and shows calls from your iPhone.",
    facts: [["18 hours", "battery"], ["50m", "water resistance"], ["iPhone", "required"]],
    specs: [["Works with", "iPhone"], ["Water resistance", "50m"], ["Battery", "Up to 18 hours"]] },
  { slug: "jbl-flip", name: "Flip speaker", brand: "JBL", category: "gadgets", keywords: "bluetooth speaker sound audio", price: 158000, was: 185000, tint: mint,
    colors: [{ name: "Black", hex: "#262626", ...shots("jbl-black") }, { name: "Red", hex: "#a8231c", ...shots("jbl-red") }],
    summary: "A loud, waterproof speaker that fits in a bag.",
    facts: [["12 hours", "battery"], ["Waterproof", "body"], ["Bluetooth", "connection"]],
    specs: [["Battery", "Up to 12 hours"], ["Water", "Waterproof"], ["Connection", "Bluetooth"]] },
  { slug: "dualsense", name: "DualSense controller", brand: "Sony", category: "gadgets", price: 118000, tint: sky,
    colors: [{ name: "White", hex: "#e9ebf0", ...shots("dualsense") }],
    summary: "The wireless controller for PlayStation 5. Also works with PC.",
    facts: [["PS5", "and PC"], ["USB-C", "charging"], ["Haptic", "feedback"]],
    specs: [["Works with", "PS5, PC"], ["Charging port", "USB-C"], ["Connection", "Bluetooth"]] },
  { slug: "macbook-air-13", name: "MacBook Air 13-inch", brand: "Apple", category: "gadgets", keywords: "laptop computer", price: 1850000, tint: sky,
    colors: [{ name: "Silver", hex: "#d5d8d9", ...shots("macbook-air") }],
    options: [{ label: "256GB", add: 0 }, { label: "512GB", add: 290000 }],
    summary: "A light, silent laptop that lasts through a working day without power.",
    facts: [["18 hours", "battery"], ["1.24kg", "weight"], ["16GB", "memory"]],
    specs: [["Screen", "13.6-inch"], ["Memory", "16GB"], ["Battery", "Up to 18 hours"], ["Weight", "1.24kg"]] },
  { slug: "macbook-pro-14", name: "MacBook Pro 14-inch", brand: "Apple", category: "gadgets", keywords: "laptop computer", price: 2950000, tint: stone,
    colors: [{ name: "Silver", hex: "#dcdde0", ...shots("macbook-pro") }],
    summary: "The fast one, for video, design and heavy work.",
    facts: [["14-inch", "screen"], ["16GB", "memory"], ["512GB", "storage"]],
    specs: [["Screen", "14-inch"], ["Memory", "16GB"], ["Storage", "512GB"]] },
  { slug: "dell-laptop", name: "14-inch laptop", brand: "Dell", category: "gadgets", keywords: "computer", price: 685000, tint: stone,
    colors: [{ name: "Graphite", hex: "#55585a", ...shots("dell-laptop") }],
    summary: "A dependable Windows laptop for school and office work.",
    facts: [["14-inch", "Full HD screen"], ["512GB", "SSD"], ["Windows", "11"]],
    specs: [["Screen", "14-inch Full HD"], ["Memory", "8GB"], ["Storage", "512GB SSD"], ["System", "Windows 11"]] },
  { slug: "ipad-pro", name: "iPad Pro 11-inch", brand: "Apple", category: "gadgets", keywords: "tablet", price: 1390000, tint: lilac,
    colors: [{ name: "Space Black", hex: "#303235", ...shots("ipad-pro") }],
    options: [{ label: "256GB", add: 0 }, { label: "512GB", add: 280000 }],
    summary: "A bright, fast tablet for drawing, editing and films.",
    facts: [["11-inch", "120Hz screen"], ["USB-C", "port"], ["Pencil", "support"]],
    specs: [["Screen", "11-inch, 120Hz"], ["Charging port", "USB-C"], ["Accessories", "Apple Pencil, Magic Keyboard"]] },
  { slug: "desk-fan", name: "USB desk fan", brand: "Binatone", category: "gadgets", price: 32000, tint: blush,
    colors: [{ name: "Bronze", hex: "#7a5c4b", ...shots("desk-fan") }],
    summary: "A small, strong fan that can run from a power bank.",
    facts: [["USB", "powered"], ["All-metal", "body"], ["Tilting", "head"]],
    specs: [["Power", "USB"], ["Body", "Metal"], ["Head", "Tilts"]] },

  { slug: "washing-machine-7kg", name: "7kg washing machine", brand: "Aliomatic", category: "electronics", keywords: "washer laundry front load", price: 465000, was: 520000, tint: sky,
    colors: [{ name: "White", hex: "#f2f2f3", ...shots("washing-machine") }],
    summary: "A front loader that washes a family’s clothes in one go.",
    facts: [["7kg", "load"], ["16", "programmes"], ["Front", "loading"]],
    specs: [["Load", "7kg"], ["Type", "Front loading"], ["Programmes", "16"], ["Size", "85 × 60 × 54 cm"]] },
  { slug: "smart-tv-65", name: "65-inch smart TV", brand: "Samsung", category: "electronics", keywords: "television telly", price: 985000, tint: stone,
    colors: [{ name: "Black", hex: "#1f2021", ...shots("smart-tv-65") }],
    summary: "A big 4K screen for match days and film nights.",
    facts: [["65-inch", "screen"], ["4K", "picture"], ["Wi-Fi", "built in"]],
    specs: [["Screen", "65-inch 4K"], ["Ports", "HDMI and USB"], ["Wi-Fi", "Yes"], ["Width", "145 cm"]] },
  { slug: "fridge-side-by-side", name: "Side-by-side fridge", brand: "Samsung", category: "electronics", keywords: "refrigerator freezer", price: 1480000, tint: sand,
    colors: [{ name: "Steel", hex: "#77726e", ...shots("fridge-side-by-side") }],
    summary: "Fridge on one side, freezer on the other, cold water in the door.",
    facts: [["Two", "full-height doors"], ["Water", "in the door"], ["Frost-free", "cooling"]],
    specs: [["Type", "Side by side"], ["Water dispenser", "Yes"], ["Frost-free", "Yes"], ["Size", "178 × 91 × 72 cm"]] },
  { slug: "split-ac", name: "1.5HP split AC", brand: "LG", category: "electronics", keywords: "air conditioner conditioning cooling", price: 520000, tint: mint,
    colors: [{ name: "White", hex: "#eceeee", ...shots("split-ac") }],
    summary: "Cools a bedroom or parlour quickly, then stays quiet.",
    facts: [["1.5HP", "cooling power"], ["Split", "indoor and outdoor unit"], ["Remote", "included"]],
    specs: [["Power", "1.5HP"], ["Type", "Split unit"], ["Installation", "Not included"]] },
  { slug: "fridge-freezer", name: "Double-door fridge", brand: "Smeg", category: "electronics", keywords: "refrigerator freezer", price: 890000, tint: blush,
    colors: [{ name: "Pale blue", hex: "#a9c6cd", ...shots("fridge-freezer") }],
    summary: "Freezer on top, fridge below, in a colour worth showing off.",
    facts: [["Two", "doors"], ["Top", "freezer"], ["60cm", "wide"]],
    specs: [["Type", "Top freezer"], ["Doors", "2"], ["Width", "60 cm"]] },
  { slug: "microwave", name: "20-litre microwave", brand: "Daewoo", category: "electronics", keywords: "oven kitchen", price: 92000, was: 110000, tint: lilac,
    colors: [{ name: "Mint white", hex: "#e3ece8", ...shots("microwave") }],
    summary: "Hot food in minutes, with simple dials and a proper handle.",
    facts: [["20 litres", "capacity"], ["Dial", "controls"], ["Defrost", "setting"]],
    specs: [["Capacity", "20 litres"], ["Controls", "Dial"], ["Defrost", "Yes"]] },
  { slug: "smart-tv-55", name: "55-inch smart TV", brand: "LG", category: "electronics", keywords: "television telly", price: 640000, tint: sand,
    colors: [{ name: "Black", hex: "#1d1f20", ...shots("smart-tv-55") }],
    summary: "A big, bright 4K screen for the parlour.",
    facts: [["55-inch", "screen"], ["4K", "picture"], ["Wi-Fi", "built in"]],
    specs: [["Screen", "55-inch"], ["Picture", "4K"], ["Connection", "Wi-Fi and HDMI"]] },
  { slug: "smart-tv-43", name: "43-inch smart TV", brand: "Hisense", category: "electronics", keywords: "television telly", price: 395000, tint: mint,
    colors: [{ name: "Black", hex: "#1f2021", ...shots("smart-tv") }],
    summary: "A 4K TV with streaming apps built in.",
    facts: [["43-inch", "screen"], ["4K", "picture"], ["Wi-Fi", "built in"]],
    specs: [["Screen", "43-inch 4K"], ["Ports", "HDMI and USB"], ["Wi-Fi", "Yes"]] },
  { slug: "fridge-single-door", name: "Single-door fridge", brand: "Haier Thermocool", category: "electronics", keywords: "refrigerator freezer", price: 285000, tint: stone,
    colors: [{ name: "Black", hex: "#15100f", ...shots("fridge-single-door") }],
    summary: "A compact fridge with a small freezer, for one or two people.",
    facts: [["148L", "capacity"], ["1", "door"], ["160V to 260V", "works on"]],
    specs: [["Capacity", "148 litres"], ["Freezer", "18 litres"], ["Size", "54.8 x 54.7 x 103.1cm"], ["Lock and key", "Yes"]] },
  { slug: "fridge-double-door", name: "225-litre double-door fridge", brand: "Haier Thermocool", category: "electronics", keywords: "refrigerator freezer", price: 560000, tint: sand,
    colors: [{ name: "Silver", hex: "#a9abab", ...shots("fridge-double-door") }],
    summary: "A tall fridge with a big freezer that stays cold through a power cut.",
    facts: [["225L", "capacity"], ["117L", "freezer"], ["2", "doors"]],
    specs: [["Capacity", "225 litres"], ["Freezer", "117 litres"], ["Size", "52.5 x 58.3 x 156cm"]] },
  { slug: "washing-machine-twin-tub", name: "10.2kg twin-tub washer", brand: "Haier Thermocool", category: "electronics", keywords: "washing machine laundry", price: 295000, tint: sky,
    colors: [{ name: "White", hex: "#f1f3f4", ...shots("washing-machine-twin-tub") }],
    summary: "Wash on one side, spin on the other. Simple dials and no plumbing to fit.",
    facts: [["10.2kg", "wash load"], ["Twin tub", "semi-automatic"], ["30 min", "soak program"]],
    specs: [["Wash load", "10.2kg"], ["Type", "Semi-automatic, top load"], ["Wash programs", "3"]] },
  { slug: "washing-machine-12kg", name: "12kg washing machine", brand: "Hisense", category: "electronics", keywords: "washer laundry", price: 1050000, tint: stone,
    colors: [{ name: "Black", hex: "#2b2b2f", ...shots("washing-machine-12kg") }],
    summary: "A big front loader for a full family wash.",
    facts: [["12kg", "wash load"], ["Front", "loading"], ["Automatic", "wash and spin"]],
    specs: [["Wash load", "12kg"], ["Type", "Automatic, front load"]] },
  { slug: "tower-ac", name: "3HP standing AC", brand: "Hisense", category: "electronics", keywords: "air conditioner cooling tower", price: 1450000, tint: mint,
    colors: [{ name: "White", hex: "#f4f5f5", ...shots("tower-ac") }],
    summary: "Cools a large parlour without anything fixed to the wall.",
    facts: [["3HP", "cooling power"], ["Inverter", "motor"], ["Standing", "indoor unit"]],
    specs: [["Power", "3HP"], ["Type", "Floor standing, inverter"]] },
  { slug: "microwave-42l", name: "42-litre microwave", brand: "LG", category: "electronics", keywords: "oven kitchen", price: 320000, tint: lilac,
    colors: [{ name: "Silver", hex: "#b9bbbd", ...shots("microwave-42l") }],
    summary: "Room for a whole chicken, with a turn dial and clear display.",
    facts: [["42L", "capacity"], ["1,200W", "power"], ["Smart Inverter", "heating"]],
    specs: [["Capacity", "42 litres"], ["Power", "1,200W"]] },
  { slug: "jackery-explorer-2000", name: "Explorer 2000 v2 power station", brand: "Jackery", category: "electronics", keywords: "inverter generator battery backup", price: 1650000, tint: sand,
    colors: [{ name: "Black and orange", hex: "#3a3e3e", ...shots("jackery-explorer-2000") }],
    summary: "Quiet backup for the TV, fridge, fan and Wi-Fi. No fuel, no fumes.",
    facts: [["2,048Wh", "capacity"], ["2,200W", "output"], ["3", "AC sockets"]],
    specs: [["Capacity", "2,048Wh"], ["Output", "2,200W"], ["Battery", "LiFePO4"], ["AC sockets", "3"]] },
  { slug: "itel-power-tank", name: "Power Tank power station", brand: "itel", category: "electronics", keywords: "inverter generator battery backup", price: 450000, tint: mint,
    colors: [{ name: "White", hex: "#f1f3f4", image: "/squares/itel-power-tank.webp" }],
    summary: "Home backup for lights, fan, TV and Wi-Fi.",
    facts: [["1,000Wh", "capacity"], ["500W", "output"], ["Solar", "charging"]],
    specs: [["Capacity", "1,000Wh"], ["Output", "500W"], ["Battery", "LiFePO4"], ["Charging", "Wall or solar"]] },
  { slug: "bluetti-ac50b", name: "AC50B power station", brand: "Bluetti", category: "electronics", keywords: "inverter generator battery backup", price: 456000, tint: lilac,
    colors: [{ name: "Grey", hex: "#4c5054", ...shots("bluetti-ac50b") }],
    summary: "Small enough to carry, strong enough for a fan, TV and Wi-Fi.",
    facts: [["448Wh", "capacity"], ["700W", "output"], ["45 min", "to 80% charge"]],
    specs: [["Capacity", "448Wh"], ["Output", "700W"], ["Battery", "LiFePO4"], ["Charging", "0 to 80% in 45 minutes"]] },
  { slug: "ecoflow-delta-3-1500", name: "DELTA 3 1500 power station", brand: "EcoFlow", category: "electronics", keywords: "inverter generator battery backup", price: 1250000, tint: mint,
    colors: [{ name: "Silver", hex: "#b4b5b3", ...shots("ecoflow-delta-3-1500") }],
    summary: "Enough for a fridge, TV and fans, and ready again in about an hour.",
    facts: [["1,536Wh", "capacity"], ["1,800W", "output"], ["60 min", "to 80% charge"]],
    specs: [["Capacity", "1,536Wh"], ["Output", "1,800W"], ["Outlets", "13"], ["Charging", "0 to 80% in 60 minutes"]] },
  { slug: "bluetti-ac200pl", name: "AC200PL power station", brand: "Bluetti", category: "electronics", keywords: "inverter generator battery backup", price: 1950000, tint: sky,
    colors: [{ name: "Black and orange", hex: "#2b2c2e", ...shots("bluetti-ac200pl") }],
    summary: "Big backup that keeps a fridge going through the night.",
    facts: [["2,304Wh", "capacity"], ["2,400W", "output"], ["1 hour", "to 80% charge"]],
    specs: [["Capacity", "2,304Wh"], ["Output", "2,400W"], ["Expandable", "Up to 8kWh"], ["Charging", "0 to 80% in 1 hour"]] },
  { slug: "table-fan", name: "16-inch table fan", brand: "Binatone", category: "electronics", keywords: "cooling", price: 38000, tint: mint,
    colors: [{ name: "Black and cream", hex: "#2b2723", ...shots("table-fan") }],
    summary: "Three speeds and a wide blade for hot nights.",
    facts: [["16-inch", "blade"], ["3", "speeds"], ["Push", "buttons"]],
    specs: [["Blade", "16-inch"], ["Speeds", "3"], ["Controls", "Push button"]] },
];

export const getProduct = (slug: string) => products.find((p) => p.slug === slug);
export const pick = (...slugs: string[]) => slugs.map((s) => getProduct(s)!).filter(Boolean);
export const percentOff = (p: Product) => (p.was ? Math.round((1 - p.price / p.was) * 100) : 0);
