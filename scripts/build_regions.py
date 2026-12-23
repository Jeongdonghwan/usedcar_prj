"""지역 사실 → data/regions.json (키 = 페이지의 place). 출처: 행정안전부 행정동별 주민등록 세대수 2026.09.30(data.go.kr/data/15097974).
원본은 C:/side_Prj/curtain_prj/data/raw 것을 읽는다. 시·군·구: 세대 수·1인 세대·읍면동 수·세대 많은 읍면동 8곳. 동: 행정동 이름이 그대로 맞을 때만 그 동의 세대 수(dhh).
인천 중구·동구·서구는 2026-07 행정구역 개편(제물포구·영종구·검단구·서해구)으로 이 자료에 없다 — 비워 둔다.
  python -I -X utf8 scripts/build_regions.py
"""
import csv, json, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
SIDO = {'경기': '경기도', '충남': '충청남도', '충북': '충청북도', '인천': '인천광역시'}
hh = [r for r in csv.DictReader(open('C:/side_Prj/curtain_prj/data/raw/mois_households_20260930.csv', encoding='cp949')) if r['읍면동명']]
pages = json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages']
def sgg(sido, full):
    rows = [r for r in hh if r['시도명'] == SIDO[sido] and (r['시군구명'] == full or r['시군구명'].startswith(full + ' '))]
    if not rows: return None
    rows.sort(key=lambda r: -int(r['전체세대수']))
    return dict(hh=sum(int(r['전체세대수']) for r in rows), one=sum(int(r['1인세대']) for r in rows), ndong=len(rows), dongs=[r['읍면동명'].replace('.', '·') for r in rows[:8]], rows=rows)
out, cache = {}, {}
for p in pages:
    if p['place'] in out or p['unit'] == '시·도': continue
    full = p['full'] if p['unit'] == '시·군' else next(x['full'] for x in pages if x['place'] == p['city'] and x['unit'] == '시·군')
    key = (p['sido'], full)
    if key not in cache: cache[key] = sgg(*key)
    s = cache[key]
    if not s: continue
    o = dict(full=full, hh=s['hh'], one=s['one'], ndong=s['ndong'], dongs=s['dongs'])
    if p['unit'] == '동':
        d = p['full'].split()[-1]; m = [r for r in s['rows'] if r['읍면동명'] == d]
        o['dong'] = d; o['dhh'] = int(m[0]['전체세대수']) if m else 0
    out[p['place']] = o
json.dump(out, open(ROOT / 'data/regions.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=0)
places = {p['place'] for p in pages if p['unit'] != '시·도'}
print(len(out), '/', len(places), '곳 · 자료 없는 곳', sorted(places - set(out))[:20], '· 동 세대 맞은 곳', sum(1 for v in out.values() if v.get('dhh')), '/', sum(1 for v in out.values() if 'dong' in v))
