import { PRODUCTS, productJsonLd } from "@/lib/shop";
import { SHOP_SITE as SITE } from "@/lib/site";

export const revalidate = 86400;

// AI 에이전트·검색엔진이 한 번에 읽는 전체 상품 카탈로그 (schema.org ItemList)
export function GET() {
  const body = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "패션데일리 브랜드 스토어 상품 카탈로그",
    url: SITE,
    numberOfItems: PRODUCTS.length,
    itemListElement: PRODUCTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, item: productJsonLd(p, SITE) })),
  };
  return new Response(JSON.stringify(body), {
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "public, max-age=3600" },
  });
}
