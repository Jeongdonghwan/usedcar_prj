# 배감독 중고차 (yellocar.kr) — 이어서 작업하는 Claude에게

먼저 `SITE.md`(구조·주소·오픈 묶음·점검)와 `FACTS.md`(쓸 수 있는 사실)를 읽는다.

## 현재 상태 (2026-12-23)
- 로컬에서만 만들었다. 배포·커밋·원격 저장소 없음(`git init` 까지).
- 키워드 5,500쪽(`data/site-pages.json`, 전부 조합기 글) + 별도 키워드 1쪽. 기본 빌드는 **wave 1 = 100쪽**(매입 쪽 50 + 수출 쪽 50)만 연다. 나머지 5,400쪽은 wave 2~5 — `data/drip.json` 의 `maxWave` 를 올리거나 `OPEN_WAVE=n` 으로 연다.
- 예전 도메인 주소 4개를 글자 그대로 쓴다(`data/legacy-urls.json`). 정적 빌드 뒤 `scripts/postbuild.py` 가 그 이름의 파일로 옮기고, 서버는 `scripts/nginx-legacy.conf` 규칙이 필요하다.
- 점검(wave 1 빌드): check_all 전 항목 통과, 조합기 점검(5,500쪽) 미달 0.

## 지킬 것
- 대답과 안내는 한국어.
- 업체 사실은 FACTS.md 에 있는 것만. 매입 사례·후기·시세 금액·경력 연수·건수·'최고가'·할부 승인이나 금리 약속 금지. 영상 내용은 짐작해 쓰지 않는다(제목은 받은 그대로).
- 형식 규칙은 스킬 `programmatic-seo`(composer-patterns §5)·`seo-meta`·`site-launch` 그대로. 디자인은 `web-design`(알약 버튼·이모지·베이지 단색·같은 카드 반복 금지).
- 사업자 정보(푸터·소개)는 사업자등록증대로. 화면 이름은 '배감독 중고차', 채널 이름은 '배감독TV(중고차감독)'.
- 도메인은 `lib/site.ts` 의 `SITE_URL` 한 곳(+ `data/drip.json` siteUrl). 전화·카카오톡·사업자 정보도 `lib/site.ts`.
- 본문·title 을 바꾼 날은 `lib/site.ts` 의 `UPDATED` 를 올린다.

## 자주 쓰는 명령
```
python -I -X utf8 scripts/build_pages.py        # 키워드 엑셀 → data/site-pages.json (wave 1 고르기 포함)
python -I -X utf8 scripts/build_regions.py      # 행안부 세대수 → data/regions.json
npx tsc --noEmit ; npx tsx scripts/x_check.ts ; npx tsx scripts/x_combo.ts   # 5,500쪽 전부 점검(빌드 없이)
python -I -X utf8 scripts/make_og.py            # og 이미지(열린 묶음만)
OPEN_WAVE=1 npx next build ; python -I -X utf8 scripts/postbuild.py out       # 빌드 + 예전 주소 파일·사이트맵·llms.txt
python -I -X utf8 scripts/serve_local.py 4391   # 로컬 보기(예전 주소 규칙 포함)
cd .. ; python -I -X utf8 C:/Users/jdhwa/.claude/skills/site-launch/scripts/check_all.py usedcar_prj
```
