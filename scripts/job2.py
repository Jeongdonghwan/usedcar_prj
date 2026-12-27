"""키워드마다 한 쪽 — python -I scripts/job2.py <시작 번호> <개수>   (인자 없이: 시작 번호·남은 개수)
번호 = 묶음 표의 대표 키워드(group_job.rows 순서) 먼저, 그다음 나머지 키워드(job.queue 순서). 번호는 고정이고, 이미 글 파일이 있는 쪽은 출력에서 빠진다."""
import json, sys, zlib
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import group_job as g
ROOT = g.ROOT
SHAPES = ['지역 사정형 — 그 지역 자료에서 나오는 쓸모 있는 말을 줄기로(단지 수·세대 수 숫자 나열 금지)', '비교형 — 고를 것 두세 가지를 표 하나로 견주고 어떤 경우에 무엇이 맞는지',
          '순서형 — 차례가 중요한 내용을 번호 목록 하나로', '확인 목록형 — 챙길 것을 점 목록이나 표로', '묻고 답하기형 — 읽는 사람이 스스로 가릴 물음들로 절을 세운다']
def order():
    q = {p['kw']: p for p in g.job.queue()}
    reps = [q[r['kw']] for r in g.rows()]
    seen = {p['kw'] for p in reps}
    out = reps + [p for p in g.job.queue() if p['kw'] not in seen]
    R = g.reps()
    for i, p in enumerate(out, 1):
        h = zlib.crc32(p['kw'].encode())
        p.update(번호=i, slug=p['slug'].split('/')[-1], 모양=SHAPES[h % 5], 말투=['합니다체', '해요체'][h // 5 % 2])
        p['file'] = f"content/pages/{p['slug']}.json"; p['있음'] = (ROOT / p['file']).exists()
    by = {}
    for p in out:
        if p['kw'] in R: by.setdefault(p.get('city') or p['place'], []).append(p['kw'])
    for p in out: p['링크 걸 수 있는 대표 키워드'] = [k for k in by.get(p.get('city') or p['place'], []) if k != p['kw']][:12]
    return out
if __name__ == '__main__':
    o = order(); todo = [p for p in o if not p['있음']]
    if len(sys.argv) < 3: print(f"전체 {len(o)} · 쓴 글 {len(o) - len(todo)} · 남음 {len(todo)} · 시작 번호 {todo[0]['번호'] if todo else '-'}"); sys.exit()
    a, c = int(sys.argv[1]), int(sys.argv[2])
    Rg = json.load(open(ROOT / 'data/regions.json', encoding='utf-8'))
    for p in todo:
        if a <= p['번호'] < a + c:
            print(json.dumps({**{k: p.get(k) for k in ('번호', 'kw', 'slug', 'file', 'place', 'full', 'unit', 'word', 'service', 'h1max', 'angle', '모양', '말투', '링크 걸 수 있는 대표 키워드')}, '지역 자료': Rg.get(p['place']) or Rg.get(p.get('city'))}, ensure_ascii=False))
