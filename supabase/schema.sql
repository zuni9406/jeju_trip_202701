-- Supabase 대시보드 > SQL Editor 에 붙여 넣고 실행하세요.
-- 앱 서버만 service_role 키로 접근하므로, RLS를 켜고 정책은 만들지 않아요
-- (anon 키로는 아무것도 읽거나 쓸 수 없어요).

create table if not exists public.trip (
  id int primary key default 1 check (id = 1),
  data jsonb not null,
  version int not null default 1,
  updated_at timestamptz not null default now()
);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  who text not null,
  day int not null default 0,
  place text not null default '',
  pid text not null default '',
  rate int not null default 0 check (rate between 0 and 5),
  text text not null default '',
  photos text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.replies (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  who text not null,
  text text not null,
  created_at timestamptz not null default now()
);

create index if not exists replies_post_idx on public.replies(post_id);

alter table public.trip enable row level security;
alter table public.posts enable row level security;
alter table public.replies enable row level security;

-- 서버(service_role)가 표를 읽고 쓸 수 있게 권한을 명시해요.
grant usage on schema public to service_role;
grant all on table public.trip, public.posts, public.replies to service_role;

-- 사진 저장용 비공개 버킷
insert into storage.buckets (id, name, public)
values ('photos', 'photos', false)
on conflict (id) do nothing;
