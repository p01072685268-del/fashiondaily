import { NextResponse, type NextRequest } from "next/server";

// 브랜드 스토어(상품 허브)는 shop. 하위도메인에서만 연다.
// shop.fashiondaily.co.kr/kodak  ->  app/shop/kodak
// 메인 도메인에서 /shop 으로 들어오면 404로 보낸다.
export function middleware(req: NextRequest) {
  const host = (req.headers.get("host") ?? "").toLowerCase();
  const url = req.nextUrl.clone();
  const isShop = host.startsWith("shop.");

  if (isShop) {
    if (!url.pathname.startsWith("/shop")) url.pathname = `/shop${url.pathname === "/" ? "" : url.pathname}`;
    const headers = new Headers(req.headers);
    headers.set("x-site", "shop");
    return NextResponse.rewrite(url, { request: { headers } });
  }

  if (url.pathname === "/shop" || url.pathname.startsWith("/shop/")) {
    url.pathname = "/__not_found";
    return NextResponse.rewrite(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!_next/|api/|favicon.ico|opengraph-image).*)"],
};
