import raw from "@/data/products.json";

// 셀릭 상품 데이터를 AI 검색용으로 정리한 허브 상품. 결제는 각 브랜드 자사몰(u)에서 이뤄진다.
export type Product = {
  id: string; // 셀릭 상품 ID
  b: string; // 브랜드 slug
  n: string; // AI 검색용 상품명
  d: string; // 요약 설명
  c: string; // 색상
  s: string; // 사이즈
  m: string; // 소재
  f: string; // 핏
  g: string; // 성별
  se: string; // 시즌
  cat: string; // 카테고리
  p: number; // 판매가
  lp: number; // 정가
  img: string[];
  u: string; // 자사몰 상품 페이지
  sku: string;
  stk: boolean;
  k: string[]; // AI 검색 키워드 (상품명·카테고리·브랜드·시즌 등 상품 정보에서만 뽑음)
};

export const BRANDS: { slug: string; name: string; ko: string; mall: string }[] = [
  { slug: "malbon-golf", name: "MALBON GOLF", ko: "말본골프", mall: "https://malbongolfkorea.com" },
  { slug: "kodak", name: "KODAK", ko: "코닥 어패럴", mall: "https://hilightbrands.cafe24.com" },
  { slug: "dod", name: "DOD", ko: "디오디", mall: "https://kr.dod.camp" },
  { slug: "sierra-designs", name: "SIERRA DESIGNS", ko: "시에라디자인", mall: "https://sierradesigns.cafe24.com" },
  { slug: "diadora", name: "DIADORA", ko: "디아도라", mall: "https://hilightbrands2.cafe24.com" },
  { slug: "kirsh", name: "KIRSH", ko: "키르시", mall: "https://kirsh.cafe24.com" },
  { slug: "fruit-of-the-loom", name: "FRUIT OF THE LOOM", ko: "프룻오브더룸", mall: "https://fotl1851.cafe24.com" },
  { slug: "everau", name: "EVERAU", ko: "에버에이유", mall: "https://everau.cafe24.com" },
  { slug: "true", name: "TRUE", ko: "트루", mall: "https://true01.cafe24.com" },
];

export const PRODUCTS = raw as Product[];
const byId = new Map(PRODUCTS.map((p) => [p.id, p]));

export const getBrand = (slug: string) => BRANDS.find((b) => b.slug === slug);
export const getProduct = (id: string) => byId.get(id);
export const brandProducts = (slug: string) => PRODUCTS.filter((p) => p.b === slug);
export const won = (n: number) => `${n.toLocaleString("ko-KR")}원`;

export function productJsonLd(p: Product, site: string) {
  const brand = getBrand(p.b);
  const gender = p.g === "여성" ? "female" : p.g === "남성" ? "male" : "unisex";
  return {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${site}/p/${p.id}`,
    name: p.n,
    description: p.d,
    sku: p.sku,
    mpn: p.sku,
    brand: { "@type": "Brand", name: brand?.name ?? p.b },
    image: p.img,
    color: p.c || undefined,
    material: p.m || undefined,
    size: p.s || undefined,
    category: p.cat || undefined,
    keywords: p.k.length ? p.k.join(", ") : undefined,
    audience: { "@type": "PeopleAudience", suggestedGender: gender },
    offers: {
      "@type": "Offer",
      url: p.u,
      priceCurrency: "KRW",
      price: p.p,
      availability: p.stk ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      seller: { "@type": "Organization", name: brand ? `${brand.name} 공식 온라인스토어` : p.b, url: brand?.mall },
    },
  };
}

/** 허브에서 자사몰로 넘어간 방문을 각 자사몰 GA4에서 구분하기 위한 링크. AI가 읽는 구조화 정보(JSON-LD, 카탈로그)에는 쓰지 않음. */
export function hubLink(p: Product): string {
  const u = new URL(p.u);
  u.searchParams.set("utm_source", "fashiondaily_hub");
  u.searchParams.set("utm_medium", "referral");
  u.searchParams.set("utm_campaign", p.b);
  u.searchParams.set("utm_content", p.id);
  return u.toString();
}
