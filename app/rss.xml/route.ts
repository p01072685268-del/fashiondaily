// 네이버 서치어드바이저·구글에 제출하는 RSS 피드 (최근 글 50개)
import { SITE } from "@/lib/site";
import { supabaseServer } from "@/lib/supabase";
import { excerpt } from "@/lib/types";

export const revalidate = 600;

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

export async function GET() {
  const sb = supabaseServer();
  const [{ data: posts }, { data: boards }] = await Promise.all([
    sb.from("posts").select("id,board_slug,author_name,title,body,created_at").order("created_at", { ascending: false }).limit(50),
    sb.from("boards").select("slug,name"),
  ]);
  const boardName = new Map((boards ?? []).map((b) => [b.slug as string, b.name as string]));
  const items = (posts ?? []).map((p) => `
    <item>
      <title>${esc(p.title)}</title>
      <link>${SITE}/p/${p.id}</link>
      <guid isPermaLink="true">${SITE}/p/${p.id}</guid>
      <description>${esc(excerpt(p.body, 300))}</description>
      <category>${esc(boardName.get(p.board_slug) ?? p.board_slug)}</category>
      <author>${esc(p.author_name)}</author>
      <pubDate>${new Date(p.created_at).toUTCString()}</pubDate>
    </item>`).join("");
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>패션데일리 | 매일 패션 소식 커뮤니티</title>
    <link>${SITE}</link>
    <description>매일 아침 국내외 패션 소식 브리핑, 세일·패밀리세일·발매 정보, 데일리룩 인증까지.</description>
    <language>ko</language>${items}
  </channel>
</rss>`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
