import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { SHOP_SITE as SITE } from "@/lib/site";
import { brandProducts, getBrand } from "@/lib/shop";
import ProductCard from "@/components/ProductCard";

export const dynamic = "force-dynamic";
const PER = 60;

export async function generateMetadata({ params }: { params: Promise<{ brand: string }> }): Promise<Metadata> {
  const b = getBrand((await params).brand);
  if (!b) return {};
  return {
    title: `${b.name} (${b.ko}) 상품`,
    description: `${b.name} ${b.ko} 공식 상품의 소재, 사이즈, 색상, 가격 정보. 구매는 ${b.ko} 공식 온라인스토어에서.`,
    alternates: { canonical: `${SITE}/${b.slug}` },
  };
}

export default async function BrandPage({ params, searchParams }: { params: Promise<{ brand: string }>; searchParams: Promise<{ page?: string }> }) {
  const b = getBrand((await params).brand);
  if (!b) notFound();
  const all = brandProducts(b.slug);
  const pages = Math.max(1, Math.ceil(all.length / PER));
  const page = Math.min(pages, Math.max(1, Number((await searchParams).page) || 1));
  const list = all.slice((page - 1) * PER, page * PER);
  return (
    <>
      <Link href="/" className="crumb">브랜드 스토어</Link>
      <section className="sec">
        <p className="eyebrow">{b.ko}</p>
        <h1>{b.name}</h1>
        <p className="desc">상품 {all.length.toLocaleString("ko-KR")}개 · 구매는 <a href={b.mall} rel="noopener" target="_blank" className="more">{b.ko} 공식 온라인스토어</a>에서 진행돼요.</p>
      </section>
      <ul className="pgrid">{list.map((p) => <ProductCard key={p.id} p={p} />)}</ul>
      {pages > 1 ? (
        <nav className="spager" aria-label="페이지">
          {page > 1 ? <Link href={`/${b.slug}?page=${page - 1}`} className="btn ghost small">이전</Link> : null}
          <span className="meta">{page} / {pages}</span>
          {page < pages ? <Link href={`/${b.slug}?page=${page + 1}`} className="btn ghost small">다음</Link> : null}
        </nav>
      ) : null}
    </>
  );
}
