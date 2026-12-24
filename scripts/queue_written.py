"""공개 목록(data/written.json) 관리 — 점검을 통과한 새 글만 올리고, 하루 perDay 쪽씩 공개일을 잡는다.
  python -I scripts/queue_written.py                  # 통과한 글을 목록 끝에 올린다(공개일 없음 = 써 두기만 한 상태)
  python -I scripts/queue_written.py --start 2026-12-26   # 공개일이 없는 글에 그날부터 하루 perDay 쪽씩 날짜를 잡는다
이미 날짜가 잡힌 글은 건드리지 않는다(열린 글을 닫지 않는다). 재고가 모자란 날은 있는 만큼만 열린다."""
import datetime, json, sys
from collections import Counter
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_written import check, ROOT
sys.stdout.reconfigure(encoding='utf-8')
F = ROOT / 'data/written.json'
Q = json.loads(F.read_text(encoding='utf-8')); have = {x['slug'] for x in Q['items']}
ok, bad = check()
new = [s for s in ok if s not in have]          # check() 가 검색수 큰 순으로 돌려준다
Q['items'] += [{'slug': s, 'date': None} for s in new]
if '--start' in sys.argv:
    d = datetime.date.fromisoformat(sys.argv[sys.argv.index('--start') + 1]); used = Counter(x['date'] for x in Q['items'] if x['date'])
    for x in Q['items']:
        if x['date']: continue
        while used[d.isoformat()] >= Q['perDay']: d += datetime.timedelta(days=1)
        x['date'] = d.isoformat(); used[x['date']] += 1
F.write_text(json.dumps(Q, ensure_ascii=False, indent=0) + '\n', encoding='utf-8')
by = Counter(x['date'] or '날짜 없음' for x in Q['items'])
print(f"목록 {len(Q['items'])}쪽(새로 올림 {len(new)}) · 점검 미달로 못 올린 글 {len(bad)}")
for k in sorted(by)[-8:]: print(' ', k, by[k])
