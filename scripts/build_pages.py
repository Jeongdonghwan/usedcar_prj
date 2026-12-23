"""keywords/중고차_경기충청인천_키워드.xlsx(첫 시트 5,500행, 검색수 많은 순) → data/site-pages.json
  python -I -X utf8 scripts/build_pages.py
오픈 묶음(wave): 1 = 먼저 여는 100쪽(매입 쪽 50 + 수출 쪽 50), 2~5 = 나머지를 넷으로. city = 지역 허브(/area/<city>/): 시·도 4곳 + 시·군·구(일반구는 '수원 팔달'처럼 따로). 동 키워드는 그 시·군·구 허브에 든다.
service = lib/svc.ts SVC 키. 전부 조합기 글(mode='compose', lib/combo.ts).
"""
import json, sys
from collections import Counter
from pathlib import Path
from openpyxl import load_workbook
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SVC = {'중고차매입': '매입', '중고차출장매입': '매입', '내차팔기': '매입', '중고차판매': '매입', '중고차팔기': '매입', '차량매입': '매입', '중고차매입업체': '매입', '중고차수출': '수출', '수출차매입': '수출',
       '중고차시세': '시세·견적', '중고차견적': '시세·견적', '중고차매매': '매매', '저신용중고차': '매매'}
SIDO = ['경기', '충남', '충북', '인천']
rows = list(load_workbook(ROOT / 'keywords/중고차_경기충청인천_키워드.xlsx', read_only=True).worksheets[0].iter_rows(min_row=2, values_only=True))
hub = {(sido, full): kw[: -len(word)].strip() for no, kw, sido, full, unit, word, _ in rows if unit in ('시군구', '구·군')}
pages, seen, cities = [], set(), {s: [s] for s in SIDO}
EXPORT = ('중고차수출', '수출차매입')   # board_no=2 목록. 나머지 단어는 board_no=1
# 먼저 여는 묶음(wave 1) = 매입 쪽 50 + 수출 쪽 50: 월 검색수 큰 순, 검색수 10 넘는 것이 모자라면 시·군·구(광역 포함) 키워드로 채운다
V = lambda v: v if isinstance(v, int) else 0   # '< 10' 은 0 으로
first = set()
for ex in (False, True):
    side = [r for r in rows if (r[5] in EXPORT) == ex]
    pick = [r for r in side if V(r[6]) > 10][:50]
    pick += [r for r in side if r not in pick and r[4] != '동·읍면리'][: 50 - len(pick)]
    assert len(pick) == 50; first |= {r[1] for r in pick}
rest = [r for r in rows if r[1] not in first]
wave = {r[1]: 1 for r in rows if r[1] in first} | {r[1]: 2 + i * 4 // len(rest) for i, r in enumerate(rest)}
for i, (no, kw, sido, full, unit, word, _vol) in enumerate(rows, 1):
    place = kw[: -len(word)].strip(); slug = kw.replace(' ', '-')
    assert slug not in seen and place, kw; seen.add(slug)
    if unit == '광역': u, city, parent = '시·도', sido, ''
    elif unit == '동·읍면리':
        u = '동'; sg = ' '.join(full.split()[:-1]); sg = sg if (sido, sg) in hub else ' '.join(full.split()[:1]); city = parent = hub[(sido, sg)]
    else: u, city, parent = '시·군', place, sido
    # slug 는 빌드 폴더 경로 그대로(out/board/free/<키워드>/) — check_all 이 이 값으로 파일을 찾는다. 화면 주소는 lib/data.ts pagePath
    pages.append(dict(n=i, no=no, kw=kw, slug='board/free/' + slug, label=place, place=place, full=full, city=city, word=word, service=SVC[word], mod='', unit=u, prio=1,
                      wave=wave[kw], parent=parent, sido=sido, mode='compose', vol=V(_vol), board=2 if word in EXPORT else 1))
for p in pages:
    if p['city'] not in cities[p['sido']]: cities[p['sido']].append(p['city'])
for s in cities: cities[s] = [s] + sorted(cities[s][1:])
json.dump({'pages': pages, 'sido': SIDO, 'cities': cities}, open(ROOT / 'data/site-pages.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
print('페이지', len(pages), '묶음', dict(Counter(p['wave'] for p in pages)), '단위', dict(Counter(p['unit'] for p in pages)))
print('분류', dict(Counter(p['service'] for p in pages)), '시도', dict(Counter(p['sido'] for p in pages)), '허브', {k: len(v) for k, v in cities.items()})
print('wave1', [(p['kw'], p['vol'], p['board']) for p in pages if p['wave'] == 1]); print([ (p['kw'],p['full'],p['city']) for p in pages if p['unit']=='동'][:6])
