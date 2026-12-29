import Image from "next/image";

// A group of products behind the bottom edge of a shop banner. The scene is 240 wide and 94 tall, and
// the floor is 16 below the edge, so the edge cuts across everything standing on it.
// Each one is [cut-out file, middle, height, { up: from the edge, turn: degrees }]; later ones stand in front.
type Prop = [file: string, middle: number, height: number, extra?: { up?: number; turn?: number }];
const floor = -16;

// Seven phones turned around one point below the banner, like a hand of cards.
const fan: Prop[] = ["tecno-spark-20-pro", "iphone-16-black", "xiaomi-15", "iphone-17-pro-max-orange", "pixel-9-pro-xl", "infinix-note-40-pro", "galaxy-s25-ultra-front"].map((file, i) => {
  const turn = (i - 3) * 9, a = (turn * Math.PI) / 180;
  return [file, 120 + 130 * Math.sin(a), 108, { up: floor - 130 * (1 - Math.cos(a)), turn }];
});

const scenes: Record<string, Prop[]> = {
  shop: [["smart-tv-55", 112, 82, { up: 4 }], ["fridge-side-by-side", 36, 108], ["oraimo-boompop-air-orange", 212, 82], ["oraimo-spacebox-max", 174, 106], ["washing-machine", 74, 68], ["iphone-17-pro-max-orange", 126, 82, { turn: 5 }]],
  cart: [["smart-tv-55", 78, 76, { up: 6 }], ["fridge-side-by-side", 206, 106], ["oraimo-boompop-pro-gold", 34, 84], ["macbook-air", 128, 74, { up: -8 }], ["washing-machine", 168, 66], ["iphone-17-pro-max-orange", 80, 84, { turn: -6 }]],
  lost: [["fridge-double-door", 210, 104], ["microwave", 112, 66, { up: -6 }], ["oraimo-spacebox-max", 42, 98], ["table-fan", 170, 84]],
  phones: fan,
  accessories: [["oraimo-cable-white", 77, 96, { turn: -3 }], ["case-ultramarine", 153, 106, { turn: 9 }], ["case-clear", 116, 110, { turn: -4 }], ["oraimo-power-bank-blue", 32, 92, { turn: -4 }], ["oraimo-power-bank-orange", 208, 96], ["oraimo-charger-white", 172, 62, { up: -10 }]],
  gadgets: [["oraimo-spacebox-max", 44, 104], ["ipad-pro", 164, 100], ["oraimo-boompop-pro-gold", 203, 96], ["macbook-air", 114, 90], ["dualsense", 42, 54, { turn: -6 }], ["apple-watch", 164, 66]],
  electronics: [["smart-tv-55", 112, 84, { up: 4 }], ["fridge-freezer", 28, 102], ["fridge-side-by-side", 188, 108], ["washing-machine", 60, 68], ["washing-machine-12kg", 216, 66], ["firman-generator", 142, 64]],
  televisions: [["smart-tv-55", 54, 78], ["smart-tv", 188, 80], ["smart-tv-65", 120, 98]],
  appliances: [["fridge-freezer", 70, 98], ["fridge-double-door", 170, 100], ["fridge-side-by-side", 120, 108], ["washing-machine", 36, 70], ["washing-machine-12kg", 206, 70]],
  laptops: [["macbook-pro", 56, 82], ["dell-laptop", 190, 86], ["macbook-air", 120, 98]],
  audio: [["oraimo-boompop-air-orange", 68, 96], ["oraimo-boompop-pro-gold", 174, 96], ["oraimo-spacebox-max", 120, 110], ["oraimo-spacebuds-fit-white", 30, 62], ["oraimo-spacebuds-2-lavender", 214, 62]],
};

export function BannerScene({ name }: { name: string }) {
  return (
    <div className="scene" aria-hidden="true">
      <div>
        {scenes[name]?.map(([file, middle, height, extra], i) => (
          <span key={file} style={{ "--x": middle, "--h": height, "--up": extra?.up ?? floor, "--turn": `${extra?.turn ?? 0}deg`, "--n": i } as React.CSSProperties}>
            <Image src={`/products/${file}.webp`} alt="" width={height * 10} height={height * 10} sizes="(max-width: 640px) 65vw, 420px" preload />
          </span>
        ))}
      </div>
    </div>
  );
}
