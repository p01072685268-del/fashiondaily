import { supabaseServer } from "@/lib/supabase";

export const dynamic = "force-dynamic";

// 허브 → 자사몰 클릭 집계(브랜드 × 일자). 숫자만 내보내고 개인정보는 없다. 내부 성과 대시보드가 읽는다.
const DASHBOARD = "https://p01072685268-del.github.io";

export async function GET() {
  const { data, error } = await supabaseServer().rpc("hub_click_stats");
  const body = error ? { ok: false, rows: [] } : { ok: true, updated: new Date().toISOString(), rows: data ?? [] };
  return new Response(JSON.stringify(body), {
    status: error ? 503 : 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "public, max-age=300",
      "access-control-allow-origin": DASHBOARD,
      "x-robots-tag": "noindex",
    },
  });
}
