"use client";
import Link from "next/link";
import { useUser } from "@/lib/useUser";

// 검색으로 들어온 비회원에게 글 아래에서 가입을 권하는 배너. 회원에게는 안 보인다.
export default function JoinCta({ next, boardName }: { next: string; boardName: string }) {
  const { me, loading } = useUser();
  if (loading || me) return null;
  const href = `/login?mode=signup&next=${encodeURIComponent(next)}`;
  return (
    <aside className="join-cta" aria-label="회원가입 안내">
      <p className="join-kicker">패션데일리 회원이 되어 보세요</p>
      <h2>이런 {boardName} 소식, 매일 받아보고 싶다면</h2>
      <ul>
        <li>📰 매일 아침 9시 반, 국내외 패션 소식 브리핑</li>
        <li>🔥 브랜드 패밀리세일·할인 정보를 가장 먼저</li>
        <li>💬 댓글로 코디·사이즈 질문하고 데일리룩 자랑하기</li>
      </ul>
      <div className="join-btns">
        <Link href={href} className="btn accent big">10초 만에 무료 가입</Link>
        <Link href={`/login?next=${encodeURIComponent(next)}`} className="btn ghost big">로그인</Link>
      </div>
    </aside>
  );
}
