import Link from "next/link";
import type { Post } from "@/lib/types";
import { timeAgo } from "@/lib/types";

export default function PostList({ posts, showBoard, ranked }: { posts: Post[]; showBoard?: Record<string, string>; ranked?: boolean }) {
  if (!posts.length) return <p className="empty">아직 글이 없어요. 첫 글을 남겨 보세요!</p>;
  return (
    <ul className="plist">
      {posts.map((p, i) => (
        <li key={p.id} className={p.is_pinned ? "pinned" : ""}>
          <Link href={`/p/${p.id}`}>
            {ranked && <span className="rank">{String(i + 1).padStart(2, "0")}</span>}
            <span className="tl">
              {p.is_pinned && <span className="tag">공지</span>}
              {p.post_type === "industry" && <span className="tag ad">광고·협찬</span>}
              {showBoard && <span className="bname">{showBoard[p.board_slug]}</span>}
              <span className="ptitle">{p.title}</span>
              {p.comment_count > 0 && <span className="ccount">{p.comment_count}</span>}
            </span>
            <span className="meta">
              {p.author_name} · {timeAgo(p.created_at)}{p.like_count > 0 ? ` · ♥ ${p.like_count}` : ""}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
