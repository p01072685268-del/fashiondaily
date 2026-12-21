// 검색엔진(네이버·구글)용 키워드와 구조화 데이터.
// 글의 게시판·제목·본문에서 키워드를 자동으로 뽑아 메타태그와 본문 하단 태그에 쓴다.
import type { Board, Post } from "./types";
import { excerpt } from "./types";
import { SITE } from "./site";

// 게시판마다 사람들이 실제로 검색하는 말
const BOARD_KEYWORDS: Record<string, string[]> = {
  notice: ["패션 커뮤니티", "패션데일리", "패션 카페"],
  briefing: ["패션 뉴스", "오늘의 패션 소식", "패션 브리핑", "패션업계 동향", "브랜드 소식"],
  sale: ["세일 정보", "패밀리세일", "할인 정보", "쿠폰", "아울렛", "패밀리세일 일정"],
  release: ["콜라보", "발매 정보", "신상 발매", "드로우", "한정판", "발매일"],
  dailylook: ["데일리룩", "오늘의 코디", "OOTD", "코디 추천", "옷 잘입는 법"],
  free: ["코디 고민", "사이즈 추천", "패션 질문", "옷 추천"],
  poll: ["패션 투표", "패션 이벤트"],
  review: ["추천템", "내돈내산", "패션 아이템 추천", "옷 추천", "후기"],
  recommend: ["추천템", "내돈내산", "패션 아이템 추천", "옷 추천", "후기"],
};

// 글에 나오면 키워드로 잡을 브랜드·기업·아이템 이름
const TERMS = [
  // 국내 패션 기업·플랫폼
  "삼성물산", "한섬", "LF", "신세계인터내셔날", "코오롱FnC", "무신사", "29CM", "W컨셉", "에이블리", "지그재그", "크림", "KREAM",
  "이랜드", "F&F", "휠라", "형지", "세정", "더네이쳐홀딩스", "롯데백화점", "신세계백화점", "현대백화점", "갤러리아",
  // 브랜드
  "나이키", "아디다스", "뉴발란스", "아식스", "푸마", "살로몬", "호카", "온러닝", "컨버스", "반스", "닥터마틴",
  "노스페이스", "파타고니아", "아크테릭스", "디스커버리", "내셔널지오그래픽", "코닥", "MLB", "캉골", "널디",
  "유니클로", "자라", "H&M", "COS", "탑텐", "스파오", "에잇세컨즈", "무신사 스탠다드",
  "구찌", "샤넬", "루이비통", "에르메스", "프라다", "디올", "생로랑", "발렌시아가", "보테가 베네타", "셀린느", "미우미우", "로에베", "몽클레르",
  "스투시", "슈프림", "칼하트", "마르디 메크르디", "마뗑킴", "아더에러", "디스이즈네버댓", "앤더슨벨", "르메르", "아미", "메종키츠네",
  "타임", "마인", "시스템", "구호", "빈폴", "헤지스", "닥스", "띠어리", "랄프로렌", "타미힐피거", "라코스테", "말본", "골프웨어",
  // 아이템·키워드
  "패딩", "롱패딩", "숏패딩", "코트", "니트", "가디건", "청바지", "데님", "운동화", "스니커즈", "러닝화", "부츠", "가방", "백팩",
  "후드티", "맨투맨", "셔츠", "슬랙스", "원피스", "스커트", "레깅스", "골프웨어", "애슬레저", "고프코어", "러닝",
  "패밀리세일", "블랙프라이데이", "시즌오프", "아울렛", "팝업스토어", "팝업",
];

const uniq = (a: string[]) => [...new Set(a.map((s) => s.trim()).filter(Boolean))];

export function postKeywords(post: Post, board: Board): string[] {
  const text = `${post.title}\n${post.body}`;
  const lower = text.toLowerCase();
  const found = TERMS.filter((t) => lower.includes(t.toLowerCase()));
  // 본문에 쓴 #해시태그도 키워드로
  const tags = [...text.matchAll(/(?:^|\s)#([0-9A-Za-z가-힣_]{2,20})/g)].map((m) => m[1]);
  const year = new Date(post.created_at).getFullYear();
  const extra: string[] = [];
  if (board.slug === "briefing") extra.push(`${year} 패션 트렌드`);
  if (board.slug === "sale" && found.length) extra.push(...found.slice(0, 3).map((b) => `${b} 세일`));
  if (board.slug === "release" && found.length) extra.push(...found.slice(0, 3).map((b) => `${b} 발매`));
  return uniq([...tags, ...found, ...extra, ...(BOARD_KEYWORDS[board.slug] ?? []), board.name, "패션데일리"]).slice(0, 20);
}

export function boardKeywords(board: Board): string[] {
  return uniq([board.name, ...(BOARD_KEYWORDS[board.slug] ?? []), "패션 커뮤니티", "패션데일리"]);
}

// 검색 결과에 보이는 설명: 본문 앞부분 + 게시판 이름
export function postDescription(post: Post, board: Board) {
  return `${excerpt(post.body, 140)} | ${board.name} - 패션데일리`;
}

export function postJsonLd(post: Post, board: Board, keywords: string[]) {
  const url = `${SITE}/p/${post.id}`;
  const isNews = board.slug === "briefing";
  return [
    {
      "@context": "https://schema.org",
      "@type": isNews ? "NewsArticle" : "DiscussionForumPosting",
      headline: post.title.slice(0, 110),
      description: excerpt(post.body, 160),
      url,
      mainEntityOfPage: url,
      datePublished: post.created_at,
      author: { "@type": isNews ? "Organization" : "Person", name: post.author_name },
      publisher: { "@type": "Organization", name: "패션데일리", url: SITE },
      image: post.image_url ? [post.image_url] : [`${SITE}/opengraph-image`],
      keywords: keywords.join(", "),
      articleSection: board.name,
      inLanguage: "ko-KR",
      interactionStatistic: [
        { "@type": "InteractionCounter", interactionType: "https://schema.org/CommentAction", userInteractionCount: post.comment_count },
        { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: post.like_count },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "패션데일리", item: SITE },
        { "@type": "ListItem", position: 2, name: board.name, item: `${SITE}/b/${board.slug}` },
        { "@type": "ListItem", position: 3, name: post.title, item: url },
      ],
    },
  ];
}

// <script type="application/ld+json"> 안에 넣을 때 </script> 로 깨지지 않게
export const ldJson = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
