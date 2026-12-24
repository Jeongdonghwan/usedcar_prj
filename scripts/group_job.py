"""묶음 순서 작업 목록 — python -I scripts/group_job.py <시작> <개수>
순서 = keywords/*_키워드묶음.xlsx '묶음' 시트(검색수 있는 묶음 → 시·군·구 → 동)에서 이미 열려 있는 쪽을 뺀 것.
쪽마다: 대표 키워드 줄(job.py 와 같은 꼴) + 함께 담는 키워드 + 그 묶음에 이미 쓴 글 파일."""
import json, sys, glob, importlib.util
from pathlib import Path
import openpyxl
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
spec = importlib.util.spec_from_file_location('job', ROOT / 'scripts/job.py'); job = importlib.util.module_from_spec(spec); spec.loader.exec_module(job)
def rows():
    f = glob.glob(str(ROOT / 'keywords/*_키워드묶음.xlsx'))[0]
    q = {p['kw']: p for p in job.queue()}
    out = []
    for r in list(openpyxl.load_workbook(f, read_only=True)['묶음'].iter_rows(values_only=True))[1:]:
        if '열려' in (r[10] or ''): continue
        p = q[r[2]]; base = p['slug'].split('/')[-1]
        rest = [x.rsplit('(', 1) for x in (r[4] or '').split(', ') if x]
        out.append({'순서': len(out) + 1, 'kw': p['kw'], 'slug': base, 'file': f'content/pages/{base}.json', '대표 글 있음': (ROOT / f'content/pages/{base}.json').exists(),
                    'place': p['place'], 'unit': p['unit'], 'word': p['word'], 'h1max': p['h1max'], '묶음': r[8], '대표 검색수': r[3],
                    '함께 담는 키워드': [{'kw': k, '검색수': int(v.rstrip(')'))} for k, v in rest],
                    '묶음에 이미 쓴 글': [f"content/pages/{q[k]['slug'].split('/')[-1]}.json" for k, _ in rest if (ROOT / f"content/pages/{q[k]['slug'].split('/')[-1]}.json").exists()]})
    return out
def reps():   # 대표 키워드 전부(이미 열린 쪽 포함) — 본문 링크가 가도 되는 곳
    f = glob.glob(str(ROOT / 'keywords/*_키워드묶음.xlsx'))[0]
    return {r[2] for r in list(openpyxl.load_workbook(f, read_only=True)['묶음'].iter_rows(values_only=True))[1:]}
if __name__ == '__main__':
    a, c = int(sys.argv[1]), int(sys.argv[2])
    R = json.load(open(ROOT / 'data/regions.json', encoding='utf-8'))
    for x in rows()[a - 1:a - 1 + c]:
        x['지역 자료'] = R.get(x['place'])
        print(json.dumps(x, ensure_ascii=False))
