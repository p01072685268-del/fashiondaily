import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getBrand, getProduct, productJsonLd, won } from "@/lib/shop";
import { SHOP_SITE as SITE } from "@/lib/site";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = getProduct((await params).id);
  if (!p) return {};
  return {
    title: p.n,
    description: p.d,
    keywords: p.k,
    alternates: { canonical: `${SITE}/p/${p.id}` },
    openGraph: { title: p.n, description: p.d, url: `${SITE}/p/${p.id}`, images: p.img.slice(0, 1) },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const p = getProduct((await params).id);
  if (!p) notFound();
  const b = getBrand(p.b);
  const facts: [string, string][] = [
    ["브랜드", b ? `${b.name} (${b.ko})` : p.b],
    ["색상", p.c],
    ["사이즈", p.s],
    ["소재", p.m],
    ["핏", p.f],
    ["성별", p.g],
    ["시즌", p.se],
    ["카테고리", p.cat],
    ["모델번호", p.sku],
  ].filter((f): f is [string, string] => Boolean(f[1]));
  const ld = JSON.stringify(productJsonLd(p, SITE)).replace(/</g, "\\u003c");
  return (
    <article className="pdetail">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ld }} />
      <Link href={`/${p.b}`} className="crumb">{b?.name ?? "브랜드 스토어"}</Link>
      <div className="pd-grid">
        <div className="pd-imgs">
          {p.img.map((src, i) => <img key={src} src={src} alt={i === 0 ? p.n : ""} loading={i === 0 ? "eager" : "lazy"} />)}
        </div>
        <div className="pd-info">
          <p className="eyebrow">{b?.name}</p>
          <h1>{p.n}</h1>
          <p className="pd-price">{p.lp > p.p ? <s>{won(p.lp)}</s> : null} <b>{won(p.p)}</b></p>
          <p className="desc">{p.d}</p>
          <dl className="pd-facts">
            {facts.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
          </dl>
          {p.k.length ? (
            <div className="pd-kw">
              <h2>이런 검색에 맞아요</h2>
              <ul>{p.k.map((k) => <li key={k}>{k}</li>)}</ul>
            </div>
          ) : null}
          <a href={`/go/${p.id}`} className="btn big accent" rel="noopener nofollow" target="_blank">
            {b?.ko ?? "브랜드"} 공식몰에서 구매하기 <span className="arr" aria-hidden>→</span>
          </a>
          <p className="meta">결제와 배송은 {b?.ko ?? "브랜드"} 공식 온라인스토어에서 진행돼요. 가격과 재고는 공식몰 기준이에요.</p>
        </div>
      </div>
    </article>
  );
}
