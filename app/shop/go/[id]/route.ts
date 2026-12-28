import { NextResponse, type NextRequest } from "next/server";
import { getProduct, hubLink } from "@/lib/shop";
import { supabaseServer } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// 검색엔진·AI 크롤러·링크 미리보기는 사람 클릭이 아니므로 세지 않는다.
const BOT = /bot|crawl|spider|slurp|preview|fetch|scrape|headless|lighthouse|python|curl|wget|httpclient|facebookexternalhit|embedly|gptbot|chatgpt|oai-searchbot|claude|perplexity|bytespider|yeti|daum/i;

// 허브 상품 페이지의 "공식몰에서 구매하기" → 클릭 한 번 기록 → 자사몰 상품 페이지로 이동
export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const p = getProduct((await params).id);
  if (!p) return NextResponse.redirect(new URL("/", req.url), 302);
  const ua = req.headers.get("user-agent") ?? "";
  const prefetch = req.headers.get("purpose") === "prefetch" || req.headers.get("sec-purpose")?.includes("prefetch");
  if (ua && !BOT.test(ua) && !prefetch) {
    try {
      await supabaseServer().rpc("log_hub_click", { p_product: p.id, p_brand: p.b });
    } catch {
      // 집계 실패해도 구매 이동은 막지 않는다
    }
  }
  const res = NextResponse.redirect(hubLink(p), 302);
  res.headers.set("cache-control", "no-store");
  res.headers.set("x-robots-tag", "noindex, nofollow");
  return res;
}
