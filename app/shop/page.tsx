import Link from "next/link";
import type { Metadata } from "next";
import { SHOP_SITE as SITE } from "@/lib/site";
import { BRANDS, PRODUCTS, brandProducts } from "@/lib/shop";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "브랜드 스토어 | 패션 브랜드 공식 상품 정보" },
  description: "말본골프, 코닥 어패럴, DOD, 시에라디자인, 디아도라, 키르시 등 브랜드 공식 상품 정보. 구매는 각 브랜드 공식 온라인스토어에서 할 수 있어요.",
  alternates: { canonical: SITE },
};

export default function ShopHome() {
  const picks = BRANDS.flatMap((b) => brandProducts(b.slug).slice(0, 2));
  return (
    <>
      <section className="sec">
        <p className="eyebrow">Brand store</p>
        <h1>브랜드 스토어</h1>
        <p className="desc">{BRANDS.length}개 브랜드의 공식 상품 {PRODUCTS.length.toLocaleString("ko-KR")}개를 소재·사이즈·색상까지 정리했어요. 구매는 각 브랜드 공식 온라인스토어에서 진행돼요.</p>
      </section>
      <section className="sec">
        <div className="sec-h"><h2>브랜드</h2></div>
        <ul className="brand-list">
          {BRANDS.map((b) => (
            <li key={b.slug}>
              <Link href={`/${b.slug}`}>
                <b>{b.name}</b>
                <span>{b.ko} · 상품 {brandProducts(b.slug).length.toLocaleString("ko-KR")}개</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section className="sec">
        <div className="sec-h"><h2>브랜드별 신상품</h2></div>
        <ul className="pgrid">{picks.map((p) => <ProductCard key={p.id} p={p} />)}</ul>
      </section>
    </>
  );
}
