# SITE — 배감독 중고차 (yellocar.kr)

경기·충남·충북·인천의 중고차 매입·수출 지역 키워드 사이트. Next.js 14 정적 내보내기 + 조합기.

## 주소 구조
| 화면 | 주소 | 만드는 곳 |
|---|---|---|
| 메인 | `/` | `app/page.tsx` |
| 지역별 중고차매입(목록) | `/board/free/list.html?board_no=1` | `app/board/free/list/[no]` → postbuild 가 `list-1.html` 로 |
| 지역별 중고차수출(목록) | `/board/free/list.html?board_no=2` | 같은 화면, `list-2.html` |
| 이용 안내 | `/shopinfo/guide.html` | `app/shopinfo/guide` → `shopinfo/guide.html` |
| 자주 묻는 질문(목록) | `/board/product/list.html?board_no=6` | `app/qna/page.tsx` → `board/product/list-6.html` |
| 질문 글 10편 | `/qna/<질문>/` | `content/qna/*.md` |
| 지역 허브(시·도, 시·군·구) | `/board/free/list/<1|2>/<지역>/` | `app/board/free/list/[no]/[city]` |
| 키워드 페이지 | `/board/free/<키워드>/` | `app/board/free/[slug]`, 글은 `lib/combo.ts` |
| 별도 키워드 1쪽 | `/울동네모터스중고차수출판매매입상담/` | `app/울동네모터스중고차수출판매매입상담` |
| 영상 모음 · 소개 | `/videos/` · `/about/` | |

- 경로(빵부스러기): 홈 › 목록 › 시도 › 시군구 › 키워드. 수출 단어(중고차수출·수출차매입)는 2번 목록, 나머지는 1번 목록 아래.
- `/qna/` 는 자주 묻는 질문 목록과 같은 화면이고 canonical 이 예전 주소를 가리킨다(점검 도구가 `/qna/` 를 찾는다). 사이트맵·메뉴에는 예전 주소만.
- canonical·사이트맵·og·RSS 의 도메인은 모두 `lib/site.ts` `SITE_URL` 에서 나온다. www 를 붙이려면 그 값(과 `data/drip.json` siteUrl)만 바꾼다.

## 예전 주소 (낙장 도메인)
- 살린 주소 4개와 지금 싣는 화면은 `data/legacy-urls.json`. 다른 주소로 넘기지 않고 그 주소에서 바로 200.
- 경로는 같고 `board_no` 만 다른 목록은 정적 파일을 `list-<번호>.html` 로 따로 만든다(`scripts/postbuild.py` 의 `LEGACY`). 서버에는 `scripts/nginx-legacy.conf` 를 넣어 `$arg_board_no` 로 파일을 고르고, 목록에 없는 번호(없음 포함)는 404.
- `out/board/free/list.html`·`out/board/product/list.html`(번호 없는 이름)은 점검 도구가 경로만 보고 파일을 찾기 때문에 둔 사본이다. nginx 규칙이 있으면 쓰이지 않는다.
- (2026-12-27) 번호 주소 `/board/faq/list.html?board_no=1~200`: 네이버가 아는 예전 주소 규칙(서치어드바이저에 `board_no=3` 이 소프트 404 로 잡힘)의 앞뒤 번호까지 글을 싣는다. 번호마다 새로 쓴 키워드 글 한 편(`data/numbered.json` — no·slug·date). date 가 잡히고 그날이 된 번호만 열리고, 그 글은 `/board/free/<키워드>/` 로는 나가지 않는다(대표 주소·사이트맵·안쪽 링크 모두 번호 주소 — `lib/data.ts` NUM·`pageEncodedPath`). 빌드는 키워드 주소로 만들고 `postbuild.py` `numbered()` 가 `board/faq/list-<번호>.html` 로 옮긴다. 서버에는 `nginx-legacy.conf` 의 `/board/faq/list.html` 규칙이 있어야 한다. 지금은 date 가 모두 null(준비만). 번호 주소 글에는 목록 캐러셀 썸네일(og)이 붙지 않는다.
- 예전 주소를 더 살릴 때: ① `data/legacy-urls.json` 에 "예전 주소 → 메뉴·파일" 한 줄 ② `postbuild.py` `LEGACY` 에 (빌드 폴더, 내보낼 파일) ③ 쿼리로 나뉘면 `nginx-legacy.conf`·`serve_local.py` `BOARDS` 에 번호 ④ `app/sitemap.ts`. 확인되지 않은 주소는 적지 않는다.
- 예전 쇼핑몰 내용(징크맨·회원가입·상품 문의)은 쓰지 않는다.

## 키워드와 오픈 묶음
- `keywords/중고차_경기충청인천_키워드.xlsx` 5,500개(원본 `C:\side_Prj\keywords_listup`). 단어 13개: 중고차매입·중고차출장매입·내차팔기·중고차판매·중고차팔기·차량매입·중고차매입업체(매입) / 중고차수출·수출차매입(수출) / 중고차시세·중고차견적(시세·견적) / 중고차매매·저신용중고차(매매).
- 단위: 시·도 49 · 시·군·구 1,003 · 동 4,448. 시도: 경기 3,882 · 충남 798 · 충북 710 · 인천 110.
- **wave 1 = 100쪽**: 매입 쪽 50 + 수출 쪽 50. 네이버 월 검색수 큰 순, 검색수 10 넘는 것이 모자란 수출 쪽은 시·도, 시·군·구 키워드로 채움(`scripts/build_pages.py`). wave 2~5 = 나머지 5,400쪽을 넷으로(1,350쪽씩).
- 공개 수 조절: `data/drip.json` `maxWave`(지금 1 — 날짜가 지나도 1묶음만). 올리면 `launch` 부터 `everyDays` 일마다 한 묶음씩 열린다. 한 번만 다르게 빌드하려면 `OPEN_WAVE=n`.
- 별도 키워드 1쪽과 메뉴의 네 주소, 질문 글은 묶음과 상관없이 늘 열려 있다.

## 글
- 키워드 페이지: `lib/combo.ts`(묶음별 요약·지식 절·공통 절·질문 절·FAQ, 지역 절은 `data/regions.json`) + `lib/words.ts`(단어 13개의 수식어·도입·첫 절). 슬러그 해시로 고정 선택.
- title = `키워드 + 수식어 | 배감독 중고차`(40자 넘으면 상호를 뺌), description = 키워드 + 같은 묶음 검색어 + 수식어 + 상호(45~80자, 전화번호는 적지 않는다 — 2026-12-28) — `lib/compose.ts`.
- 허브·목록의 title·description·지역 요약: `lib/hub.ts`.
- 지역 숫자는 행정안전부 주민등록 세대(2026-09)만. 인천 중구·동구·서구는 2026-07 개편으로 자료가 없어 숫자를 뺐다.
- '저신용중고차'는 "유튜브 채널 소개에 적힌 상담 항목"으로만 다루고 승인·금리 약속을 쓰지 않는다.

## 디자인
- (2026-12-23 17:18 교체) 사용자가 준 샘플(https://ai.jd8.co.kr/sample/cleaning/)의 구성과 수치를 따른다. 배관닥터 시안 B·시안 A/B/C 는 쓰지 않는다. 샘플의 업체 이름·문구·후기·숫자·사진·코드는 옮기지 않았다.
- 샘플에서 가져온 것: Pretendard 800 + 기울인 세리프(Instrument Serif, `public/fonts/` 에 둠) 꼬리표·큰 숫자, 짙은 그라데이션 히어로 + 아치 사진(둥근 위 999px) + 도는 원 배지 + 기울어진 메모 카드, 히어로 아래 둥근 면(48px)이 올라오는 구역, 구역 여백 130px(모바일 72), h2 54px(모바일 31), 알약 버튼(높이 64), 탭(왼쪽 단추 4 + 오른쪽 둥근 칸 36px), 큰 숫자 절차 4칸, 질문 1:1.5 두 칸(둥근 22px, 열리면 테두리·바탕), 가운데 정렬 마무리 띠(전화번호 68px), 짙은 바닥, 등장·떠오름·돌기 움직임(움직임 줄이기 설정이면 끔).
- 색은 샘플의 청록 대신 짙은 페트롤(#0d4358·#14718c, 그라데이션 #0a3547→#1a8aa6) + 노랑(#ffd84a) 하나. 면은 흰색 → 옅은 청록(#e3f2f6) → 옅은 노랑(#fff5d1).
- 메인 순서: 히어로(h1·전화 알약·카카오톡 글자 링크, 오른쪽 대표 사진 아치·배지·메모) → 약속 세 가지 + 사용자가 준 표지 그림(`public/img/cover.webp`) → 상담 항목 카드 4(탭 아님, 2026-12-23 사용자 요청) → 절차 4단계 → 준비 서류 표(메인만 말투 풀어 씀) → 영상 가로 1 + 쇼츠 3 + 채널 카드(이름은 `lib/site.ts` `VIDEO_NAME`) → 지역(매입·수출 두 칸) → 지역별 키워드 30 → 질문 8 → 전화 띠.
- 샘플과 다른 곳: 샘플의 블로그 카드 자리는 영상 썸네일(16:9 라 아치로 자르지 않고 둥근 칸에 넣음), 전후 비교 구역은 자료가 없어 준비 서류 표와 지역 목록으로 대신, 탭의 사진 자리는 숫자와 검색어를 넣은 아치 색 면, 거품 장식은 원 테두리로.
- 머리는 히어로 위에서 투명, 내려가면 흰 바탕. 1100px 아래에서는 메뉴를 접는 단추(`<details>`)로. 모바일 아래에 전화·카카오톡 알약 띠.
- 안쪽 페이지(목록·허브·키워드 글·이용 안내·질문·영상·소개·별도 키워드·404)는 머리(`.ph`)가 히어로와 같은 면이고 본문이 둥근 흰 면으로 올라온다. 클래스 이름은 그대로.
- 사진은 대표 사진 한 장(`public/img/owner.webp`)뿐 — 메인 히어로, 소개, 키워드 글 옆 칸에 한 번씩. 영상 썸네일은 '저신용' 글자가 없는 것만 보인다(메인 `VID`, 영상 모음 `THUMB`), 나머지는 빈 면.
- design_lint 경고 2개(알약 반경, 그라데이션)는 샘플을 따른 결과다.
- 영상은 썸네일만 먼저, 누르면 youtube-nocookie 임베드(`components/Video.tsx`).
- 로컬에서 화면만 볼 때: `next dev` 는 한글 주소 글에서 404·500 이 나므로 복사본에서 `OPEN_WAVE=1 npx next build` 뒤 `serve_local.py <포트> out` 으로 본다.

## 점검
- 조합기(5,500쪽): `x_check.ts`·`x_combo.ts` 미달 0.
- 빌드(wave 1): `check_all.py` — SEO 구조·중복 문서·AI 티·화면 버그·답 페이지 틀·FAQ·제목·본문·파비콘.
- 실사이트(`live_check.py`)·검색 결과 단계는 배포 뒤에 한다.

## 확인 필요 (사용자)
- 엑셀의 주소별 070 번호와 사업자명('전국자동차수출중고차매입매매시세판매센터')을 사이트에 쓸지.
- 서치어드바이저·서치콘솔 소유확인 코드(`lib/site.ts` NAVER_VERIFY·GOOGLE_VERIFY).
- www 를 붙일지, 5,500쪽을 언제부터 몇 쪽씩 열지.
- 인천은 시·도와 구·군 10곳에 단어 10개씩 110쪽이다(엑셀 그대로). 2026-07 개편 뒤의 새 구 이름(제물포구·영종구·검단구·서해구) 키워드는 없다.

## 히어로 (2026-12-23 사용자 요청: "아기자기하다, 신뢰감 드는 쪽으로, 자동차 이미지")
- 시안 A = 메인(`/`): 자동차 사진 배경 + 어두운 막, 대표 사진은 틀 없는 네모 칸, 전화로 알려 주실 것 4가지는 히어로 아래 한 줄. 아치·도는 배지·기울어진 메모·반짝이·손그림 밑줄은 뺌. 히어로에 한해 샘플 모양보다 이 요청이 먼저.
- 시안 B = `/draft-b/`(noindex, 사이트맵·RSS·llms.txt 에 없음, 비교용 — 확정되면 `app/draft-b/` 삭제): 밝은 바탕, 왼쪽 제목 + 약속 세 가지 + 버튼, 오른쪽 표지 그림. 아래 "차를 파는 날" 구역은 겹쳐서 뺌.
- 본문은 `components/HomeMain.tsx` 하나이고 `variant` 가 히어로만 바꾼다.
- 배경 사진 `public/img/hero-car.webp`(모바일 `hero-car-m.webp`): 위키미디어 공용 "File:Kia DL3 K5.JPG", 저작자 Bull-Doser, 퍼블릭 도메인(조건 없이 사용 가능) — https://commons.wikimedia.org/wiki/File:Kia_DL3_K5.JPG . 배감독의 매물·매장 사진이 아니므로 그렇게 설명을 붙이지 않는다. 업체가 실제 차량·현장 사진을 주면 바꾼다.

## 배포 준비 (2026-12-23) — 아직 안 한 것: 원격 저장소 만들기·push·서버·DNS
- 저장소 이름: `usedcar_prj` (GitHub Jeongdonghwan 계정에 같은 이름 없음 확인). 로컬 커밋까지 됨, 브랜치 main.
- 순서: GitHub 에 빈 저장소 → `git remote add origin <주소>` → `git push -u origin main` → Actions 가 빌드해 deploy 브랜치 갱신 → 서버에서 clone → `scripts/nginx-site.conf` → certbot.
- 저장소에 안 넣는 것(.gitignore): 점검 보고서(CHECK-REPORT-DATA·CROSS-CHECK), `*_rows.json`, 빌드 폴더, og 이미지(Actions 가 만듦).
- 배포 뒤 확인: ① `https://yellocar.kr/` 200, www·http 는 301 ② 예전 주소 `/board/free/list.html?board_no=1`·`?board_no=2`·`/board/product/list.html?board_no=6`·`/shopinfo/guide.html` 200, 없는 board_no 는 404 ③ `/sitemap.xml`(189)·`/rss.xml`(50편)·`/robots.txt` ④ `/favicon.ico`·`/icon.png`·`/apple-touch-icon.png` ⑤ `/draft-b/` 404 ⑥ 없는 주소 404 ⑦ `live_check.py`. `deploy.sh` 가 시안 B(`out/draft-b`)를 지우고 올린다.
