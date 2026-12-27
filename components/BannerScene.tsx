import Image from "next/image";

// A group of products standing along the bottom of a shop banner. The scene is 240 wide and 100 tall.
// Each one is [cut-out file, middle, height, { up: off the floor, turn: degrees }]; later ones stand in front.
type Prop = [file: string, middle: number, height: number, extra?: { up?: number; turn?: number }];

// Seven phones turned around one point below the banner, like a hand of cards.
const fan: Prop[] = ["tecno-spark-20-pro", "iphone-16-black", "xiaomi-15", "iphone-17-pro-max-orange", "pixel-9-pro-xl", "infinix-note-40-pro", "galaxy-s25-ultra-front"].map((file, i) => {
  const turn = (i - 3) * 10, a = (turn * Math.PI) / 180;
  return [file, 120 + 150 * Math.sin(a), 86, { up: 8 - 150 * (1 - Math.cos(a)), turn }];
});

const scenes: Record<string, Prop[]> = {
  shop: [["smart-tv-55", 108, 58, { up: 18 }], ["fridge-side-by-side", 30, 95], ["washing-machine", 64, 50], ["oraimo-boompop-air-orange", 196, 66], ["oraimo-spacebox-max", 158, 78], ["macbook-air", 116, 36], ["iphone-17-pro-max-orange", 180, 52, { turn: 6 }], ["oraimo-spacebuds-2-lavender", 224, 38]],
  phones: fan,
  accessories: [["usb-c-cable", 36, 86, { up: 3 }], ["magsafe-case", 190, 98, { up: -3 }], ["charger", 124, 68, { up: 6, turn: 5 }], ["power-bank", 146, 36], ["power-bank-marble", 82, 50]],
  gadgets: [["macbook-pro", 48, 66, { up: 4 }], ["ipad-pro", 154, 74, { up: 3 }], ["oraimo-boompop-pro-gold", 200, 84], ["macbook-air", 106, 72], ["dualsense", 40, 36, { turn: -6 }], ["apple-watch", 156, 46], ["oraimo-spacebuds-2-lavender", 224, 42]],
  electronics: [["split-ac", 112, 16, { up: 77 }], ["smart-tv-55", 112, 56, { up: 10 }], ["fridge-freezer", 24, 88], ["fridge-side-by-side", 180, 96], ["washing-machine", 54, 50], ["jackery-explorer-2000", 138, 30], ["firman-generator", 206, 48]],
  televisions: [["smart-tv-55", 54, 62, { up: 6 }], ["smart-tv", 192, 60, { up: 8 }], ["smart-tv-65", 122, 84]],
  appliances: [["split-ac", 84, 18, { up: 70 }], ["fridge-freezer", 22, 88], ["fridge-double-door", 140, 92], ["fridge-side-by-side", 184, 97], ["washing-machine", 56, 51], ["washing-machine-twin-tub", 98, 52], ["washing-machine-12kg", 217, 52]],
  laptops: [["macbook-pro", 56, 72, { up: 4 }], ["dell-laptop", 188, 70, { up: 4 }], ["macbook-air", 122, 86]],
  audio: [["oraimo-boompop-air-orange", 54, 82], ["oraimo-boompop-pro-gold", 156, 82], ["oraimo-spacebuds-fit-white", 22, 46], ["oraimo-spacebox-max", 106, 97], ["oraimo-spacebox-active-grey", 184, 36], ["oraimo-spacebuds-2-lavender", 223, 46]],
};

export function BannerScene({ name }: { name: string }) {
  return (
    <div className="scene" aria-hidden="true">
      <div>
        {scenes[name]?.map(([file, middle, height, extra], i) => (
          <span key={file} style={{ "--x": middle, "--h": height, "--up": extra?.up ?? 0, "--turn": `${extra?.turn ?? 0}deg`, "--n": i } as React.CSSProperties}>
            <Image src={`/products/${file}.webp`} alt="" width={height * 10} height={height * 10} sizes="(max-width: 640px) 45vw, 330px" preload />
          </span>
        ))}
      </div>
    </div>
  );
}
