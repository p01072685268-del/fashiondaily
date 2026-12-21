import Link from "next/link";
import { cache } from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { supabaseServer } from "@/lib/supabase";
import type { Board, Post } from "@/lib/types";
import { timeAgo } from "@/lib/types";
import Markdown from "@/components/Markdown";
import LikeButton from "@/components/LikeButton";
import Comments from "@/components/Comments";
import Poll from "@/components/Poll";
import PostActions from "@/components/PostActions";
import JoinCta from "@/components/JoinCta";
import { postKeywords, postDescription, postJsonLd, ldJson } from "@/lib/seo";

export const dynamic = "force-dynamic";

// generateMetadata 와 페이지가 같은 요청에서 한 번만 조회하도록 cache
const getPost = cache(async (id: string) => {
  if (!/^\d+$/.test(id)) return null;
  const { data } = await supabaseServer().from("posts").select("*").eq("id", id).maybeSingle();
  return data as Post | null;
});
const getBoard = cache(async (slug: string) => {
  const { data } = await supabaseServer().from("boards").select("*").eq("slug", slug).single();
  return data as Board;
});

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const p = await getPost((await params).id);
  if (!p) return {};
  const b = await getBoard(p.board_slug);
  const description = postDescription(p, b);
  return {
    // 검색 결과 제목: "글 제목 - 게시판 | 패션데일리"
    title: `${p.title} - ${b.name}`,
    description,
    keywords: postKeywords(p, b),
    alternates: { canonical: `/p/${p.id}` },
    openGraph: { type: "article", title: p.title, description, url: `/p/${p.id}`, publishedTime: p.created_at, section: b.name, images: p.image_url ? [p.image_url] : undefined },
  };
}

export default async function PostPage({ params }: { params: Promise<{ id: string }> }) {
  const post = await getPost((await params).id);
  if (!post) notFound();
  const b = await getBoard(post.board_slug);
  const keywords = postKeywords(post, b);

  return (
    <article className="post">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: ldJson(postJsonLd(post, b, keywords)) }} />
      <Link href={`/b/${b.slug}`} className="crumb">{b.emoji} {b.name}</Link>
      <h1>{post.post_type === "industry" && <span className="tag ad">광고·협찬</span>}{post.title}</h1>
      {post.post_type === "industry" && <p className="meta">브랜드·업계 관계자가 쓴 추천 글이에요. 경제적 이해관계가 있을 수 있어요.</p>}
      <div className="meta row">
        <span>{post.author_name} · {timeAgo(post.created_at)} · 조회 {post.view_count}</span>
        <PostActions postId={post.id} authorId={post.author_id} boardSlug={b.slug} />
      </div>
      {post.image_url && (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="post-img" src={post.image_url} alt={post.title} />
      )}
      <Markdown>{post.body}</Markdown>
      <Poll postId={post.id} />
      <ul className="kw" aria-label="관련 키워드">
        {keywords.filter((k) => k !== "패션데일리").slice(0, 12).map((k) => <li key={k}>#{k.replace(/\s+/g, "")}</li>)}
      </ul>
      <div className="actions">
        <LikeButton postId={post.id} initial={post.like_count} />
      </div>
      <JoinCta next={`/p/${post.id}`} boardName={b.name} />
      <Comments postId={post.id} />
    </article>
  );
}
