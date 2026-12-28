/** What the product form suggests for each kind of product, so a generator is never asked about storage. */
export type Example = {
  name: string; brand: string; summary: string; words: string;
  /** Two versions someone might sell, such as two sizes. */
  versions: [string, string];
  facts: [string, string][];
  /** Specification names already filled in for a new product, each with an example answer. */
  specs: [string, string][];
};

export const anyKind: Example = {
  name: "The product’s name", brand: "Who makes it", summary: "One or two sentences on what it’s good for", words: "Other names people call it",
  versions: ["Small", "Large"], facts: [["A number or word", "what it means"], ["1 year", "warranty"], ["2.5kg", "weight"]], specs: [["Size", "30 x 20 x 10cm"], ["Weight", "2.5kg"]],
};

export const examples: Record<string, Example> = {
  phones: { name: "Galaxy A16", brand: "Samsung", summary: "A big, bright screen and a battery that lasts all day.", words: "android smartphone", versions: ["128GB", "256GB"],
    facts: [["5,000mAh", "battery"], ["50MP", "main camera"], ["6.7-inch", "screen"]], specs: [["Screen", "6.7-inch AMOLED"], ["Storage", "128GB"], ["Memory", "8GB RAM"], ["Main camera", "50MP"], ["Battery", "5,000mAh"], ["SIM", "Dual SIM"]] },
  laptops: { name: "IdeaPad Slim 3", brand: "Lenovo", summary: "A light laptop for school and office work.", words: "computer notebook", versions: ["256GB", "512GB"],
    facts: [["15.6-inch", "screen"], ["8GB", "memory"], ["512GB", "storage"]], specs: [["Screen", "15.6-inch Full HD"], ["Processor", "Intel Core i5"], ["Memory", "8GB RAM"], ["Storage", "512GB SSD"], ["Battery", "Up to 8 hours"], ["System", "Windows 11"]] },
  tablets: { name: "Galaxy Tab A9", brand: "Samsung", summary: "A handy tablet for films, reading and school.", words: "tab ipad", versions: ["64GB", "128GB"],
    facts: [["8.7-inch", "screen"], ["5,100mAh", "battery"], ["64GB", "storage"]], specs: [["Screen", "8.7-inch"], ["Storage", "64GB"], ["Memory", "4GB RAM"], ["Battery", "5,100mAh"], ["SIM", "Wi-Fi only"]] },
  tvs: { name: "50-inch smart TV", brand: "Hisense", summary: "A clear 4K picture with YouTube and Netflix built in.", words: "television telly", versions: ["43-inch", "50-inch"],
    facts: [["50-inch", "screen"], ["4K", "picture"], ["Wi-Fi", "built in"]], specs: [["Screen", "50-inch 4K"], ["Smart apps", "YouTube, Netflix"], ["Ports", "3 HDMI, 2 USB"], ["Wi-Fi", "Yes"], ["Width", "112cm"]] },
  audio: { name: "FreePods 4", brand: "Oraimo", summary: "Clear sound, deep bass and long battery life.", words: "earphones speaker bluetooth sound", versions: ["Standard", "Pro"],
    facts: [["35 hours", "battery"], ["Bluetooth 5.2", "connection"], ["IPX5", "water resistance"]], specs: [["Battery", "Up to 35 hours"], ["Connection", "Bluetooth 5.2"], ["Water resistance", "IPX5"], ["Charging", "USB-C"]] },
  fridges: { name: "200-litre double-door fridge", brand: "Haier Thermocool", summary: "Plenty of room, and it stays cold when the light goes.", words: "refrigerator freezer", versions: ["150 litres", "200 litres"],
    facts: [["200L", "capacity"], ["2", "doors"], ["Low voltage", "start"]], specs: [["Capacity", "200 litres"], ["Freezer", "60 litres"], ["Doors", "2"], ["Voltage", "160V to 260V"], ["Size", "55 x 58 x 145cm"]] },
  washers: { name: "8kg washing machine", brand: "LG", summary: "Washes and spins a family load by itself.", words: "washer laundry", versions: ["7kg", "10kg"],
    facts: [["8kg", "wash load"], ["Front", "loading"], ["14", "programmes"]], specs: [["Wash load", "8kg"], ["Type", "Automatic, front load"], ["Programmes", "14"], ["Power", "2,000W"], ["Size", "85 x 60 x 55cm"]] },
  cooling: { name: "1.5HP inverter split AC", brand: "Hisense", summary: "Cools a bedroom quickly and uses less light.", words: "air conditioner fan cooling", versions: ["1HP", "1.5HP"],
    facts: [["1.5HP", "cooling power"], ["Inverter", "motor"], ["Copper", "pipes"]], specs: [["Power", "1.5HP"], ["Type", "Split unit, inverter"], ["Room size", "Up to 18 square metres"], ["Installation", "Not included"]] },
  generators: { name: "3.5kVA petrol generator", brand: "Sumec Firman", summary: "Runs the fridge, TV, fans and lights when the power goes off.", words: "gen fuel power backup", versions: ["2.5kVA", "3.5kVA"],
    facts: [["2.8kW", "steady power"], ["10 hours", "on a full tank"], ["Key start", "and pull cord"]], specs: [["Steady power", "2.8kW"], ["Highest power", "3.1kW"], ["Fuel", "Petrol"], ["Tank", "15 litres"], ["Runs for", "Up to 10 hours"], ["Starts with", "Key or pull cord"]] },
  "power-stations": { name: "1,000W power station", brand: "itel", summary: "Quiet backup for the TV, fan, lights and Wi-Fi. No fuel needed.", words: "inverter solar battery backup", versions: ["500W", "1,000W"],
    facts: [["1,024Wh", "capacity"], ["1,000W", "output"], ["Solar", "charging"]], specs: [["Capacity", "1,024Wh"], ["Output", "1,000W"], ["Battery", "LiFePO4"], ["Sockets", "3 AC, 4 USB"], ["Charging", "Wall or solar"]] },
  microwaves: { name: "25-litre microwave", brand: "LG", summary: "Heats and defrosts food in minutes.", words: "oven kitchen", versions: ["20 litres", "25 litres"],
    facts: [["25 litres", "capacity"], ["900W", "power"], ["Grill", "included"]], specs: [["Capacity", "25 litres"], ["Power", "900W"], ["Controls", "Buttons"], ["Grill", "Yes"]] },
  "watches-games": { name: "Watch 5 Lite", brand: "Oraimo", summary: "Counts your steps and shows your calls.", words: "smartwatch console controller", versions: ["40mm", "44mm"],
    facts: [["7 days", "battery"], ["IP68", "water resistance"], ["Bluetooth", "calls"]], specs: [["Works with", "Android and iPhone"], ["Battery", "Up to 7 days"], ["Water resistance", "IP68"], ["Charging", "Magnetic cable"]] },
  "phone-accessories": { name: "20,000mAh power bank", brand: "Oraimo", summary: "Charges most phones about four times.", words: "charger cable case powerbank", versions: ["10,000mAh", "20,000mAh"],
    facts: [["20,000mAh", "capacity"], ["22.5W", "fast charging"], ["2", "USB ports"]], specs: [["Works with", "Android and iPhone"], ["Power", "22.5W"], ["Ports", "USB-C and USB-A"]] },
  "other-accessories": { name: "Laptop backpack", brand: "HP", summary: "Keeps a 15-inch laptop safe and dry.", words: "bag case stand", versions: ["Small", "Large"],
    facts: [["15.6-inch", "laptop fits"], ["Waterproof", "cover"], ["3", "pockets"]], specs: [["Works with", "Laptops up to 15.6 inches"], ["Material", "Nylon"], ["Size", "45 x 30 x 15cm"]] },
  "other-gadgets": { name: "Wi-Fi security camera", brand: "Tapo", summary: "Watch your home from your phone.", words: "cctv camera router", versions: ["1 camera", "2 cameras"],
    facts: [["1080p", "video"], ["Night", "vision"], ["Wi-Fi", "connection"]], specs: [["Works with", "Android and iPhone"], ["Connection", "Wi-Fi"], ["Power", "Plug in"]] },
  "other-electronics": { name: "2,000W electric iron", brand: "Philips", summary: "Heats up quickly and glides over clothes.", words: "home kitchen appliance", versions: ["Small", "Large"],
    facts: [["2,000W", "power"], ["Non-stick", "plate"], ["2 metre", "cord"]], specs: [["Power", "2,000W"], ["Voltage", "220V to 240V"], ["Size", "28 x 12 x 14cm"], ["Weight", "1.2kg"]] },
};
