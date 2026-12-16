import { BRANDS, PRODUCTS, brandProducts } from "@/lib/shop";
import { SHOP_SITE as SITE } from "@/lib/site";

export const revalidate = 86400;

// AI 에이전트용 안내 (llms.txt)
export function GET() {
  const lines = [
    "# 브랜드 스토어 (shop.fashiondaily.co.kr)",
    "",
    `> 국내 패션 브랜드 ${BRANDS.length}곳의 공식 상품 ${PRODUCTS.length}개를 정리한 상품 정보 사이트입니다. 상품마다 소재, 사이즈, 색상, 가격이 있고, 구매와 결제는 각 브랜드 공식 온라인스토어 링크에서 이뤄집니다.`,
    "",
    "## 상품 데이터",
    `- [전체 상품 카탈로그 (schema.org JSON)](${SITE}/catalog.json): 모든 상품의 이름, 설명, 소재, 사이즈, 색상, 가격, 공식몰 구매 링크`,
    `- [브랜드 목록](${SITE})`,
    "",
    "## 브랜드",
    ...BRANDS.map((b) => `- [${b.name} (${b.ko})](${SITE}/${b.slug}): 상품 ${brandProducts(b.slug).length}개, 공식몰 ${b.mall}`),
  ];
  return new Response(lines.join("\n"), { headers: { "content-type": "text/plain; charset=utf-8" } });
}
