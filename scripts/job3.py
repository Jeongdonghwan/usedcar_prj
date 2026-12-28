"""직접 쓰는 글(data/method.json 'w') 글감 — python -I scripts/job3.py            → 지역별 남은 편수
                                              python -I scripts/job3.py <지역 키> <시작> <개수> → 글감 줄(JSON, 한 줄에 한 편)
지역 조사 자료(data/region-facts.json + data/region-facts.d/<키>.json)가 있는 지역만 나온다. v 3 파일이 이미 있으면 빠진다(옛 v 2 파일은 다시 쓴다)."""
import json, sys, zlib
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
def facts():
    d = {k: v for k, v in json.load(open(ROOT / 'data/region-facts.json', encoding='utf-8')).items() if not k.startswith('_')}
    for f in (ROOT / 'data/region-facts.d').glob('*.json'):
        try: d[f.stem] = json.loads(f.read_text(encoding='utf-8'))['항목']
        except Exception as e: print(f'! {f.name}: {e}', file=sys.stderr)
    return d
def todo():
    M = json.load(open(ROOT / 'data/method.json', encoding='utf-8'))['pages']; F = facts(); out = {}
    for p in json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages']:
        s = p['slug'].split('/')[-1]; f = ROOT / f'content/pages/{s}.json'
        if M[s] != 'w' or p['city'] not in F: continue
        if f.exists() and json.loads(f.read_text(encoding='utf-8')).get('v') == 3: continue
        h = zlib.crc32(p['kw'].encode())
        out.setdefault(p['city'], []).append({'kw': p['kw'], 'file': f'content/pages/{s}.json', '옛 글 있음(덮어쓴다)': f.exists(), 'unit': p['unit'], 'place': p['place'], 'full': p['full'], 'word': p['word'], 'service': p['service'], '말투': ['합니다체', '해요체'][h % 2]})
    return out, F
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    T, F = todo()
    if len(sys.argv) < 4: print(' · '.join(f'{k} {len(v)}' for k, v in T.items()), '\n합계', sum(map(len, T.values()))); sys.exit()
    k, a, c = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    for p in T.get(k, [])[a:a + c]: print(json.dumps(p, ensure_ascii=False))
