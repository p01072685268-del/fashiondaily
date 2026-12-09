"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Board } from "@/lib/types";

export default function BoardNav({ boards }: { boards: Pick<Board, "slug" | "name" | "emoji">[] }) {
  const path = usePathname();
  return (
    <nav className="wrap boards" aria-label="게시판">
      <Link href="/" className={path === "/" ? "on" : ""}>홈</Link>
      {boards.map((b) => {
        const href = `/b/${b.slug}`;
        return (
          <Link key={b.slug} href={href} className={path === href ? "on" : ""} aria-current={path === href ? "page" : undefined}>
            {b.name}
          </Link>
        );
      })}
    </nav>
  );
}
