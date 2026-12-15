# 우리집 제주 · 가족여행 웹 앱

claude.ai 아티팩트 「제주 가족여행 2027」을 Next.js + Supabase 웹 앱으로 옮긴 프로젝트예요.
탭 구성(홈 · 취향 · 지도 · 일정 · 항공·이동 · 예약 · 경비 · 기록)과 디자인, 데이터는 원본 그대로예요.

## 접근 방식
- **가족 비밀번호** (`FAMILY_PASSWORD`): 모든 탭 보기 + 여행 기록(사진·귤 별점·댓글) 남기기
- **편집자 비밀번호** (`EDITOR_PASSWORD`): 위 권한 + 화면 아래 「편집 모드」로 일정·예약·경비·지도 등 수정
- 로그인은 서명된 httpOnly 쿠키로 60일 유지돼요. 상단 「나가기」로 로그아웃해요.

## 로컬에서 실행
```bash
npm install
cp .env.example .env.local   # 비밀번호와 AUTH_SECRET 채우기
npm run dev                  # http://localhost:3000
```
Supabase 값을 비워 두면 `.data/` 폴더에 파일로 저장돼요(개발용).

## Supabase 연결
1. Supabase에서 새 프로젝트를 만들어요.
2. SQL Editor에 `supabase/schema.sql`을 붙여 넣고 실행해요 (테이블 3개 + 비공개 `photos` 버킷).
3. Project Settings → API에서 `URL`과 `service_role` 키를 `.env.local`의 `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`에 넣어요.
   service_role 키는 서버에서만 쓰여요. 브라우저로는 절대 나가지 않아요.
4. 처음 열면 `lib/seed.json`(아티팩트의 데이터)이 자동으로 들어가요.

## Vercel 배포
1. 이 폴더를 GitHub 저장소에 올리고 Vercel에서 Import 해요.
2. Environment Variables에 `.env.example`의 항목을 모두 넣어요 (`AUTH_SECRET`은 `openssl rand -hex 32`).
3. Deploy 후 링크와 가족 비밀번호를 가족 단톡방에 공유하면 끝이에요.

## 구조
```
app/page.tsx              로그인 확인 후 여행 데이터를 불러와 앱 렌더링
app/login/                가족 비밀번호 입력 화면
app/api/trip              여행 데이터 조회(GET) / 저장(PUT, 편집자만, 버전 충돌 감지)
app/api/posts, replies    여행 기록·댓글
app/api/photo/[id]        사진 (로그인한 가족만 볼 수 있게 서버가 전달)
components/TripApp.tsx    탭 라우팅(#home 등), 편집 모드, 저장/되돌리기
components/views.tsx      홈·취향·지도·일정·항공·예약·경비 화면
components/Editor.tsx     편집 패널
components/Log.tsx        여행 기록 피드
components/JejuMap.tsx    SVG 제주 지도 (핀, 일자별 경로, 위치 지정)
lib/store.ts              Supabase / 로컬 파일 저장소
lib/seed.json             초기 데이터 (아티팩트에서 가져옴)
```

## 동작 메모
- 편집 중 저장하지 않은 내용은 브라우저에 임시 저장돼서, 창을 닫았다 열어도 복구돼요.
- 두 사람이 동시에 편집해 저장하면 나중 사람에게 "다른 곳에서 먼저 저장됐어요"가 떠요(덮어쓰기 방지).
- 기록 탭은 15초마다, 여행 정보는 30초마다 새 내용을 가져와요.
- 사진은 올리기 전에 긴 변 1600px JPEG로 줄여서 올려요.
