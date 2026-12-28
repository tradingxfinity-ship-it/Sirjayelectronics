import Link from "next/link";
import { BannerScene } from "@/components/BannerScene";
import { Starts } from "@/components/Starts";

export default function NotFound() {
  return (
    <main>
      <div className="banner">
        <div className="wrap banner-in">
          <div>
            <h1>We can’t find that page</h1>
            <p className="lede">The link may be old, or the product may no longer be sold.</p>
            <Link href="/shop" className="btn btn-gold btn-big">See all products</Link>
          </div>
          <BannerScene name="lost" />
        </div>
      </div>
      <Starts title="Try one of these instead" />
    </main>
  );
}
