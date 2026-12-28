"""직접 쓰는 글(data/method.json 'w') 글감 — python -I scripts/job3.py            → 지역별 남은 편수
                                              python -I scripts/job3.py <지역 키> <시작> <개수> → 글감 줄(JSON, 한 줄에 한 편)
지역 조사 자료(data/region-facts.json + data/region-facts.d/<키>.json)가 있는 지역만 나온다. 글 파일이 이미 있으면(옛 형식 포함) 빠진다."""
import json, sys, zlib
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
def facts():
    d = {k: v for k, v in json.load(open(ROOT / 'data/region-facts.json', encoding='utf-8')).items() if not k.startswith('_')}
    for f in (ROOT / 'data/region-facts.d').glob('*.json'):
        try: d[f.stem] = json.loads(f.read_text(encoding='utf-8'))['항목']
        except Exception as e: print(f'! {f.name}: {e}', file=sys.stderr)
    return d
def dong():
    """동 글에 넘길 그 동의 사실 — 이름이 맞은 행정복지센터(2025-12-31 기준)와 그 동 주소의 발급기(2018~2020 기준, 운영시간 없음)."""
    out = {}
    for k, d in json.load(open(ROOT / 'data/dong-facts.json', encoding='utf-8')).items():
        c = [{'이름': x['이름'], '주소': x['주소']} for x in d.get('행정복지센터', []) if '이름' in x.get('근거', '')]
        m = [{'설치장소': x['설치장소'], '설치위치': x.get('설치위치'), '주소': x['주소'], '지번주소': x.get('지번주소'), '자동차등록원부': '없음' not in x.get('발급 서류 메모', '없음'), '자료 기준일': x.get('자료 기준일')} for x in d.get('발급기', []) if x.get('범위') in ('그 동 주소', '그 리 주소')]
        if c or m: out[k] = {'행정복지센터': c, '무인민원발급기': m, '행정동': d.get('행정동', [])}
    return out
def todo():
    M = json.load(open(ROOT / 'data/method.json', encoding='utf-8'))['pages']; F = facts(); D = dong(); out = {}
    for p in json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages']:
        s = p['slug'].split('/')[-1]; f = ROOT / f'content/pages/{s}.json'
        if M[s] != 'w' or p['city'] not in F: continue
        if f.exists(): continue   # 써 둔 글(옛 형식 포함)은 살린다 — 다시 쓰지 않는다(사용자 2026-12-28)
        h = zlib.crc32(p['kw'].encode())
        out.setdefault(p['city'], []).append({'kw': p['kw'], 'file': f'content/pages/{s}.json', 'unit': p['unit'], 'place': p['place'], 'full': p['full'], 'word': p['word'], 'service': p['service'], '말투': ['합니다체', '해요체'][h % 2], **({'동자료': D[p['place']]} if p['unit'] == '동' and p['place'] in D else {})})
    SLOT = ['센터 이름·주소(어느 센터로 가나)', '발급기 설치 장소·설치 위치(원부를 어디서 떼나)', '인감증명서와 본인서명사실확인서의 차이(대리 여부)와 센터', '원부의 인터넷 신청과 발급기 자료', '센터 주소와 발급기 주소·지번이 같은지']
    for v in out.values():   # 같은 동의 글끼리 동자료를 나눠 쓰게 글마다 중심 칸을 정해 준다
        n = {}
        for x in v:
            if '동자료' in x: i = n[x['place']] = n.get(x['place'], -1) + 1; x['동자료 중심'] = SLOT[i % len(SLOT)]
    for v in out.values(): v.sort(key=lambda x: '동자료' not in x and x['unit'] == '동')   # 동 사실이 없는 동 글은 뒤로
    return out, F
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    T, F = todo()
    if len(sys.argv) < 4: print(' · '.join(f'{k} {len(v)}' for k, v in T.items()), '\n합계', sum(map(len, T.values()))); sys.exit()
    k, a, c = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
    for p in T.get(k, [])[a:a + c]: print(json.dumps(p, ensure_ascii=False))
