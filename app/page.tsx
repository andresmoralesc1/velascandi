import { VelasCandiBespokeHome } from "@/components/brand-home";
import { BRAND_META, BRAND_PRODUCTS } from "@/lib/brand-data";

export default function HomePage() {
  return <VelasCandiBespokeHome meta={BRAND_META} products={BRAND_PRODUCTS} />;
}
