import type { Metadata, Viewport } from "next";
import Link from "next/link";
import "./globals.css";
import AuthButton from "@/components/AuthButton";
import BoardNav from "@/components/BoardNav";
import { getBoards } from "@/lib/boards";
import { Analytics } from "@vercel/analytics/next";
import { headers } from "next/headers";

import { SITE, SHOP_SITE } from "@/lib/site";

// middleware.ts 가 shop. 하위도메인 요청에 x-site: shop 을 붙인다.
const isShopRequest = async () => (await headers()).get("x-site") === "shop";

const SHOP_METADATA: Metadata = {
  metadataBase: new URL(SHOP_SITE),
  robots: { index: true, follow: true },
  title: { default: "브랜드 스토어 | 패션 브랜드 공식 상품 정보", template: "%s | 브랜드 스토어" },
  description: "국내 패션 브랜드 공식 상품의 소재, 사이즈, 색상, 가격 정보. 구매는 각 브랜드 공식 온라인스토어에서.",
  openGraph: { siteName: "브랜드 스토어", locale: "ko_KR", type: "website", url: SHOP_SITE },
};

export async function generateMetadata(): Promise<Metadata> {
  return (await isShopRequest()) ? SHOP_METADATA : SITE_METADATA;
}

const SITE_METADATA: Metadata = {
  metadataBase: new URL(SITE),
  alternates: { canonical: "/", types: { "application/rss+xml": `${SITE}/rss.xml` } },
  keywords: ["패션", "패션 뉴스", "패션 브리핑", "패밀리세일", "세일 정보", "콜라보", "신발 발매", "데일리룩", "코디", "패션 커뮤니티", "무신사", "브랜드 소식", "패션 정보", "옷 추천", "오늘의 코디", "할인 정보", "브랜드 세일", "패션 트렌드"],
  robots: { index: true, follow: true },
  // 네이버·구글 소유 확인 코드는 받으면 여기에 넣기
  verification: { google: undefined, other: { "naver-site-verification": "d82acf0023658d33b92d318fd65164824f461afa" } },
  title: { default: "패션데일리 | 매일 패션 소식 커뮤니티", template: "%s | 패션데일리" },
  description: "매일 아침 국내외 패션 소식 브리핑, 세일·발매 정보, 데일리룩 인증까지. 패션을 좋아하는 사람들의 커뮤니티.",
  openGraph: { siteName: "패션데일리", locale: "ko_KR", type: "website", url: SITE },
  twitter: { card: "summary_large_image" },
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#f8f5ef" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  if (await isShopRequest()) return <ShopLayout>{children}</ShopLayout>;
  const boards = await getBoards();
  const today = new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", month: "long", day: "numeric", weekday: "long" }).format(new Date());
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&display=swap" />
      </head>
      <body>
        <a href="#main" className="skip">본문으로 건너뛰기</a>
        <header className="top">
          <div className="wrap row">
            <Link href="/" className="logo" aria-label="패션데일리 홈">
              <span className="mark">fashion<i>daily</i></span>
              <span className="ko">패션데일리</span>
            </Link>
            <span className="today">{today}</span>
            <AuthButton />
          </div>
          <BoardNav boards={boards.map(({ slug, name, emoji }) => ({ slug, name, emoji }))} />
        </header>
        <main id="main" className="wrap">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <div>
              <p className="big-mark">fashion<i>daily</i></p>
              <p>패션데일리 · 매일 패션 소식을 나누는 커뮤니티</p>
              <p>브리핑의 기사 내용은 요약이며, 저작권은 각 원문 매체에 있습니다.</p>
            </div>
            <nav aria-label="게시판 바로가기">
              {boards.map((b) => (
                <Link key={b.slug} href={`/b/${b.slug}`}>{b.name}</Link>
              ))}
            </nav>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}

function ShopLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://cdn.jsdelivr.net" crossOrigin="" />
        <link rel="stylesheet" href="https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400..700&display=swap" />
      </head>
      <body>
        <a href="#main" className="skip">본문으로 건너뛰기</a>
        <header className="top">
          <div className="wrap row">
            <Link href="/" className="logo" aria-label="브랜드 스토어 홈">
              <span className="mark">brand<i>store</i></span>
              <span className="ko">브랜드 공식 상품 정보</span>
            </Link>
          </div>
        </header>
        <main id="main" className="wrap shop-main">{children}</main>
        <footer className="foot">
          <div className="wrap">
            <div>
              <p className="big-mark">brand<i>store</i></p>
              <p>각 브랜드 공식 상품 정보를 모은 곳이에요. 구매·결제·배송은 브랜드 공식 온라인스토어에서 진행돼요.</p>
            </div>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
