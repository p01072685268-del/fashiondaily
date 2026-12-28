-- 허브(shop.fashiondaily.co.kr)에서 브랜드 자사몰로 넘어간 클릭 집계
-- 개인정보(IP·쿠키·기기 정보)는 저장하지 않음. 상품 ID·브랜드·시각만.
create table if not exists public.hub_clicks (
  id bigint generated always as identity primary key,
  product_id text not null,
  brand text not null,
  created_at timestamptz not null default now()
);
alter table public.hub_clicks enable row level security;  -- 직접 읽기·쓰기는 막고 아래 함수로만
create index if not exists hub_clicks_created_at on public.hub_clicks (created_at);

-- 클릭 기록 (허브 서버의 /go/상품ID 에서만 호출)
create or replace function public.log_hub_click(p_product text, p_brand text)
returns void language sql security definer set search_path = public as $$
  insert into hub_clicks (product_id, brand) values (left(p_product, 40), left(p_brand, 40));
$$;
revoke all on function public.log_hub_click(text, text) from public;
grant execute on function public.log_hub_click(text, text) to anon, authenticated;

-- 집계만 공개 (브랜드 × 주(월요일 시작, 한국시간) 클릭 수)
create or replace function public.hub_click_stats()
returns table (brand text, week date, clicks bigint) language sql stable security definer set search_path = public as $$
  select brand, date_trunc('week', created_at at time zone 'Asia/Seoul')::date as week, count(*)
  from hub_clicks group by 1, 2 order by 2, 1;
$$;
revoke all on function public.hub_click_stats() from public;
grant execute on function public.hub_click_stats() to anon, authenticated;
