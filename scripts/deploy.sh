#!/usr/bin/env bash
# 빌드 결과(out/)만 deploy 브랜치로 올린다. GitHub Actions(.github/workflows/deploy.yml)가 main 푸시마다 + 매일 06:00 KST 실행.
#   bash scripts/deploy.sh <https://도메인>
# 열 묶음은 날짜로 정한다(data/drip.json — lib/site.ts OPEN_WAVE·make_og.py 가 같은 계산). 점검용 전체 빌드는 OPEN_WAVE=4 를 앞에.
# 서버 갱신: cd /var/www/<서버 폴더> && git fetch -q origin deploy && git reset -q --hard origin/deploy
set -euo pipefail
URL=${1:?https://도메인}
cd "$(dirname "$0")/.."
python3 -I scripts/make_og.py 2>/dev/null || python -I scripts/make_og.py   # og 이미지(public/og, git 제외): 열린 묶음까지 없는 것만
rm -rf out
SITE_URL=$URL npx next build
find out -name '_none*' -prune -exec rm -rf {} +   # 목록이 비었을 때 빌드용 자리표시
rm -rf out/draft-b out/draft-b.txt   # 히어로 시안 B(비교용, noindex)는 배포하지 않는다 — 시안이 정해지면 app/draft-b 를 지우고 이 줄도 지운다
grep -q "$URL" out/sitemap.xml || { echo "sitemap에 도메인이 없음"; exit 1; }
PY=$(command -v python3 || command -v python)
# lastmod 상태 파일을 지난 배포에서 받아 온다(없으면 새로 시작)
git fetch -q --depth 1 origin deploy 2>/dev/null && git show FETCH_HEAD:.lastmod.json > .lastmod.json 2>/dev/null || rm -f .lastmod.json
$PY -I scripts/postbuild.py out   # sitemap 나누기·llms.txt
# 열린 페이지가 쓰는 og 이미지만 남긴다 (안 열린 키워드 파일명 노출·용량 방지)
$PY -I - <<'PY'
import re, urllib.parse
from pathlib import Path
out = Path('out')
keep = set()
for f in out.rglob('*.html'):
    keep |= {urllib.parse.unquote(m) for m in re.findall(r'/og/([^"\\?]+?)\.jpg', f.read_text(encoding='utf-8', errors='ignore'))}
assert 'home' in keep, 'og 이름을 못 읽음'
n = 0
for f in (out / 'og').glob('*.jpg'):
    if f.stem not in keep:
        f.unlink(); n += 1
print('og 정리: 남긴 파일', len(keep), '지운 파일', n)
PY
cp .lastmod.json out/.lastmod.json   # 다음 빌드가 '처음 본 날'을 이어 쓰게 deploy 브랜치에 같이 둔다
REMOTE=$(git remote get-url origin)
# 바뀐 파일만 올린다 — deploy 브랜치 최신 커밋 위에 덧붙인다(og 이미지까지 매번 통째로 올리지 않게)
GD="$PWD/.deploy.git"
rm -rf "$GD"; git --git-dir="$GD" init -q -b deploy
git --git-dir="$GD" fetch -q --depth 1 "$REMOTE" deploy 2>/dev/null && git --git-dir="$GD" reset -q --soft FETCH_HEAD || true
git --git-dir="$GD" --work-tree=out add -A
git --git-dir="$GD" --work-tree=out -c user.name="$(git config user.name)" -c user.email="$(git config user.email)" \
  commit -q -m "deploy: $(date +%F)" || echo "바뀐 파일 없음"
git --git-dir="$GD" push -q "$REMOTE" deploy
rm -rf "$GD"
echo "deploy 브랜치 갱신 완료: $(find out -name '*.html' | wc -l) html"
