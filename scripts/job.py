"""쓸 쪽 목록 — python -I scripts/job.py <시작 순번> <개수>
순번 = 아직 조합기 묶음 1(열린 100쪽)에 들지 않은 쪽을 검색수 큰 순(같으면 n 순)으로 세운 자리(1부터). 이미 글 파일이 있는 쪽은 빠진다."""
import json, sys
from pathlib import Path
sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parent.parent
ANGLES = ['전화하기 전에 준비할 것을 줄기로 삼는다', '견적에서 보는 항목과 금액이 달라지는 조건을 줄기로 삼는다(숫자 없이)', '명의 이전(수출이면 말소)까지의 순서를 줄기로 삼는다',
          '할부·압류·저당이 남은 차의 정리 순서를 줄기로 삼는다', '차를 넘기기 전에 챙길 것(물건·기록·보험)을 줄기로 삼는다', '방문 견적이 어떻게 진행되는지를 줄기로 삼는다',
          '서류(등록증·인감증명서·위임장)를 줄기로 삼는다', '공동명의·법인·대리인처럼 서류가 달라지는 경우를 줄기로 삼는다', '견적만 받아 보는 경우와 그 뒤의 선택을 줄기로 삼는다',
          '오래됐거나 주행거리가 많은 차, 사고·고장 난 차를 줄기로 삼는다', '차가 집이 아닌 곳(직장·주차장)에 있을 때를 줄기로 삼는다', '차를 판 뒤에 확인할 것(이전 완료·보험·세금)을 줄기로 삼는다']
# 단어 뜻에 맞는 각도만 돌린다(견적 글에 명의 이전이 줄기가 되지 않게). 없는 단어는 전부.
FIT = {'중고차견적': [0, 1, 5, 8, 9], '중고차시세': [0, 1, 5, 8, 9], '중고차출장매입': [5, 10, 0, 4, 9], '중고차수출': [2, 9, 6, 1, 11], '수출차매입': [2, 9, 6, 1, 11], '저신용중고차': [3, 0, 1]}
def queue():
    ps = [dict(p, slug=p['slug'].split('/')[-1]) for p in json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages'] if p['wave'] > 1]
    ps.sort(key=lambda p: (-p['vol'], p['n']))
    for i, p in enumerate(ps, 1): p['seq'] = i; p['h1max'] = 40 - len(p['kw']) - 1; fit = FIT.get(p['word'], range(len(ANGLES))); p['angle'] = ANGLES[fit[i % len(fit)]]
    return ps
if __name__ == '__main__':
    a, c = int(sys.argv[1]), int(sys.argv[2])
    R = json.load(open(ROOT / 'data/regions.json', encoding='utf-8'))
    for p in queue():
        if a <= p['seq'] < a + c and not (ROOT / f"content/pages/{p['slug']}.json").exists():
            r = R.get(p['place']) or R.get(p['city'])
            reg = None if not r else {'이름': r['full'], '주민등록 세대수(행정안전부 2026-09)': r['hh'], '행정동 수': r['ndong'], '세대 많은 읍면동': r['dongs'][:5], **({'이 동의 세대수': r['dhh']} if r.get('dhh') else {})}
            print(json.dumps({**{k: p[k] for k in ('seq', 'kw', 'slug', 'place', 'full', 'sido', 'unit', 'word', 'service', 'h1max', 'angle')}, '지역 사실': reg}, ensure_ascii=False))
