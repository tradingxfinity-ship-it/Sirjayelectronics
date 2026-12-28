import { ShopFrame } from "@/components/ShopFrame";
import NotFound from "./(shop)/not-found";

/** For addresses that match nothing at all, which sit outside the shop layout. */
export default function NotFoundAnywhere() {
  return <ShopFrame><NotFound /></ShopFrame>;
}
