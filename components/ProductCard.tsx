import Link from "next/link";
import type { Product } from "@/lib/shop";
import { getBrand, won } from "@/lib/shop";

export default function ProductCard({ p }: { p: Product }) {
  const brand = getBrand(p.b);
  return (
    <li className="pcard">
      <Link href={`/p/${p.id}`}>
        <div className="pimg">{p.img[0] ? <img src={p.img[0]} alt={p.n} loading="lazy" /> : null}</div>
        <span className="pbrand">{brand?.name}</span>
        <span className="pname">{p.n}</span>
        <span className="pprice">
          {p.lp > p.p ? <s>{won(p.lp)}</s> : null} <b>{won(p.p)}</b>
        </span>
      </Link>
    </li>
  );
}
