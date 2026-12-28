"""직접 쓴 글 / 조합기 글 반반 나누기(사용자 2026-12-28 '절반은 직접 쓰고 절반은 조합기로 테스트').
사람이 고르지 않는다: 주소(slug)의 md5 홀짝(seo-experiment 실험 3). 결과는 data/method.json — 'w' 직접 쓴 글, 'c' 조합기 글.
python -I scripts/split_method.py  → 파일을 쓰고 구성 표를 찍는다."""
import json, hashlib, sys
from collections import Counter
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
side = lambda slug: 'wc'[int(hashlib.md5(slug.encode()).hexdigest(), 16) % 2]
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    P = json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages']
    m = {p['slug'].split('/')[-1]: side(p['slug'].split('/')[-1]) for p in P}
    assert side('인천-중고차수출') == side('인천-중고차수출') and set(m.values()) == {'w', 'c'}
    json.dump({'_': '직접 쓴 글(w)·조합기 글(c) 배정 — scripts/split_method.py 가 만든다. 손으로 고치지 않는다.', 'pages': m}, open(ROOT / 'data/method.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=0)
    for name, key in [('전체', lambda p: '전체'), ('지역 단위', lambda p: p['unit']), ('낱말', lambda p: p['word']), ('검색수 있음', lambda p: '있음' if p['vol'] > 0 else '없음'), ('묶음', lambda p: f"wave {p['wave']}")]:
        c = Counter((key(p), m[p['slug'].split('/')[-1]]) for p in P)
        print(f'[{name}]'); [print(f"  {k}: 직접 {c[(k, 'w')]} · 조합 {c[(k, 'c')]}") for k in sorted({k for k, _ in c})]
    have = {f.stem for f in (ROOT / 'content/pages').glob('*.json')}
    print('이미 쓴 글 파일:', '직접 쪽', sum(m.get(s) == 'w' for s in have), '· 조합 쪽', sum(m.get(s) == 'c' for s in have))
    print('검색수 합: 직접', sum(p['vol'] for p in P if m[p['slug'].split('/')[-1]] == 'w'), '· 조합', sum(p['vol'] for p in P if m[p['slug'].split('/')[-1]] == 'c'))
