import Link from "next/link";
import { supabaseServer } from "@/lib/supabase";
import { getBoards } from "@/lib/boards";
import type { Post } from "@/lib/types";
import { excerpt, timeAgo } from "@/lib/types";
import PostList from "@/components/PostList";
import Gallery from "@/components/Gallery";

export const dynamic = "force-dynamic";

export default async function Home() {
  const sb = supabaseServer();
  const boards = await getBoards();
  const names = Object.fromEntries(boards.map((b) => [b.slug, `${b.emoji} ${b.name}`]));

  const [brief, latest, popular, looks] = await Promise.all([
    sb.from("posts").select("*").eq("board_slug", "briefing").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    sb.from("posts").select("*").neq("board_slug", "briefing").order("created_at", { ascending: false }).limit(10),
    sb.from("posts").select("*").gte("created_at", new Date(Date.now() - 7 * 864e5).toISOString())
      .order("like_count", { ascending: false }).order("comment_count", { ascending: false }).limit(5),
    sb.from("posts").select("*").eq("board_slug", "dailylook").not("image_url", "is", null)
      .order("created_at", { ascending: false }).limit(6),
  ]);
  const b = brief.data as Post | null;

  const looksList = (looks.data as Post[]) ?? [];
  const briefHref = b ? `/p/${b.id}` : "/b/briefing";

  return (
    <>
      <section className="hero">
        <div className="hero-copy enter">
          <p className="eyebrow">Daily fashion briefing</p>
          <h1>오늘의 패션 소식,<br />매일 아침 <em>9시 30분</em><br />한 장으로</h1>
          <p className="lede">국내외 브랜드 뉴스, 패밀리세일, 발매 정보를 매일 아침 정리해요. 읽고, 데일리룩 올리고, 같이 이야기하는 패션 커뮤니티예요.</p>
          <div className="cta">
            <Link href={briefHref} className="btn big accent">오늘 브리핑 읽기 <span className="arr" aria-hidden>→</span></Link>
            <Link href="/login?mode=signup" className="btn big ghost">무료로 가입하기</Link>
          </div>
          <div className="hero-facts">
            <div><b>09:30</b><span>매일 브리핑 발행</span></div>
            <div><b>{boards.length}</b><span>개 게시판</span></div>
            <div><b>0원</b><span>가입·이용 무료</span></div>
          </div>
        </div>

        {b ? (
          <Link href={`/p/${b.id}`} className="front enter-card">
            <p className="eyebrow">오늘의 패션 브리핑</p>
            <strong>{b.title}</strong>
            <p>{excerpt(b.body, 150)}</p>
            <div className="foot-line">
              <span>{timeAgo(b.created_at)} · 댓글 {b.comment_count} · 좋아요 {b.like_count}</span>
              <span className="read">읽기 <span className="arr" aria-hidden>→</span></span>
            </div>
            <span className="no" aria-hidden>{new Date(b.created_at).toLocaleDateString("en-US", { timeZone: "Asia/Seoul", month: "2-digit", day: "2-digit" }).replace("/", ".")}</span>
          </Link>
        ) : (
          <Link href="/b/briefing" className="front enter-card empty-front">
            <p className="eyebrow">오늘의 패션 브리핑</p>
            <strong>매일 아침 9시 30분, 브리핑이 올라와요</strong>
            <span className="read">지난 브리핑 보기 <span className="arr" aria-hidden>→</span></span>
          </Link>
        )}
      </section>

      <div className="grid2 sec">
        <section>
          <div className="sec-h"><h2>새 글</h2></div>
          <PostList posts={(latest.data as Post[]) ?? []} showBoard={names} />
        </section>
        <section>
          <div className="sec-h"><h2>이번 주 인기글</h2></div>
          <PostList posts={(popular.data as Post[]) ?? []} showBoard={names} ranked />
        </section>
      </div>

      <section className="sec">
        <div className="sec-h">
          <h2>데일리룩</h2>
          <Link href="/b/dailylook" className="more">데일리룩 더 보기 →</Link>
        </div>
        <Gallery posts={looksList} />
      </section>

      <section className="sec">
        <div className="sec-h"><h2>게시판 둘러보기</h2></div>
        <div className="board-tiles">
          {boards.map((bd) => (
            <Link key={bd.slug} href={`/b/${bd.slug}`} className="tile">
              <span className="emoji" aria-hidden>{bd.emoji}</span>
              <strong>{bd.name}</strong>
              <span className="d">{bd.description}</span>
              <span className="arr" aria-hidden>→</span>
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
