"""직접 쓴 글 / 조합기 글 반반 나누기(사용자 2026-12-28 '절반은 직접 쓰고 절반은 조합기로 테스트').
(2026-12-28 고침, 사용자 '반반 해.. 써둔글은 살리고') 이미 글 파일이 있는 쪽은 전부 직접 쪽(w). 나머지는 사람이 고르지 않고 주소(slug) md5 순으로
직접 쪽이 전체의 절반이 될 때까지 w, 그 뒤는 조합기(c). 결과는 data/method.json — 한 번 정한 배정은 바꾸지 않는다(다시 만들려면 --force).
써 둔 글은 검색수 큰 키워드부터 쓴 것이라 두 묶음의 검색수 구성은 같지 않다 — 견줄 때는 '새로 배정된 쪽끼리'를 따로 본다(글 파일의 v 가 3 이면 새 형식).
(2026-12-28 다시 고침) 2,500/2,500 으로 맞추고 500쪽은 보류(h) — data/method.json 을 한 번 손본 것이라 --force 로 다시 만들면 보류가 사라진다. 다시 만들지 않는다.
python -I scripts/split_method.py --force  → 파일을 쓰고 구성 표를 찍는다. 인자 없이: 지금 배정의 구성 표만."""
import json, hashlib, sys
from collections import Counter
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
rank = lambda slug: hashlib.md5(slug.encode()).hexdigest()
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    P = json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages']
    S = [p['slug'].split('/')[-1] for p in P]; mf = ROOT / 'data/method.json'
    if '--force' not in sys.argv: m = json.load(open(mf, encoding='utf-8'))['pages']
    else:
        have = {f.stem for f in (ROOT / 'content/pages').glob('*.json')} & set(S)
        rest = sorted((s for s in S if s not in have), key=rank); n = len(S) // 2 - len(have)
        m = {s: 'w' if s in have or s in set(rest[:n]) else 'c' for s in S}
        sys.exit('data/method.json 은 보류(h)까지 손본 배정이다 — 다시 만들지 않는다')
    if '--force' in sys.argv: json.dump({'_': '직접 쓴 글(w)·조합기 글(c) 배정 — scripts/split_method.py 가 만든다. 손으로 고치지 않는다.', 'pages': m}, open(mf, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=0)
    for name, key in [('전체', lambda p: '전체'), ('지역 단위', lambda p: p['unit']), ('낱말', lambda p: p['word']), ('검색수 있음', lambda p: '있음' if p['vol'] > 0 else '없음'), ('묶음', lambda p: f"wave {p['wave']}")]:
        c = Counter((key(p), m[p['slug'].split('/')[-1]]) for p in P)
        print(f'[{name}]'); [print(f"  {k}: 직접 {c[(k, 'w')]} · 조합 {c[(k, 'c')]}") for k in sorted({k for k, _ in c})]
    have = {f.stem for f in (ROOT / 'content/pages').glob('*.json')}
    print('이미 쓴 글 파일:', '직접 쪽', sum(m.get(s) == 'w' for s in have), '· 조합 쪽', sum(m.get(s) == 'c' for s in have))
    print('검색수 합: 직접', sum(p['vol'] for p in P if m[p['slug'].split('/')[-1]] == 'w'), '· 조합', sum(p['vol'] for p in P if m[p['slug'].split('/')[-1]] == 'c'))
