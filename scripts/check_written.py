"""새로 쓴 글 점검 — python -I scripts/check_written.py [시작 순번 개수]   (scripts/write_brief.md 형식 규칙)
순번을 안 주면 쓴 글 전부. 미달이 있으면 종료 코드 1. 다른 스크립트는 check() 를 불러 통과한 slug 를 받는다."""
import json, re, sys
from collections import Counter
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parent))
from job import queue, ROOT
nsp = lambda t: len(re.sub(r'\s', '', t))
sents = lambda t: [x.strip() for x in re.split(r'(?<=[.?!])\s+', t) if len(x.strip()) > 8]
# FACTS.md: 시세 금액·사례·후기·경력·건수·'최고가'·승인·금리 약속 금지, 돈·현금을 내세우지 않는다(사용자 2026-12-24)
BAN = re.compile(r'현금|최고|(?<![사참])고가|비싸게|더 받|웃돈|높은 (값|가격|금액)|최저|1위|전문가|완벽|100%|24시|베테랑|후기|보증(?!금)|환불|승인(률| 가능|됩니다|해)|금리|무조건|전액|\d[\d,]*\s*(원|만원|만 원|%|건|대|년 경력|분 ?안|시간 ?안)|\d{2,4}-\d{3,4}|징크맨|울동네')
CONJ = re.compile(r'^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)')
def texts(w): return [w['lead'], w['summary']] + [x['p'] for x in w['sections']] + [x['a'] for x in w['faq']]
def check(a=1, c=10**9):
    pages = queue(); bad, subs, docs, ok = [], Counter(), {}, []
    for p in pages:
        f = ROOT / f"content/pages/{p['slug']}.json"
        if not f.exists(): continue
        try: w = json.loads(f.read_text(encoding='utf-8')); docs[p['slug']] = set(s for t in texts(w) for s in sents(t)); subs[w.get('h1sub', '')] += 1
        except Exception as e: bad.append(f"{p['seq']} {p['kw']}: JSON·필드 깨짐 {e}"); continue
        p['w'] = w
    where = Counter(s for d in docs.values() for s in d)
    for p in pages:
        if 'w' not in p or not (a <= p['seq'] < a + c): continue
        w, e, kw = p['w'], [], p['kw']
        try:
            sub, sec, faq = w['h1sub'], w['sections'], w['faq']
            if not 8 <= len(sub) <= p['h1max']: e.append(f"h1sub {len(sub)}자(8~{p['h1max']})")
            if any(x in sub for x in {p['place'], p['label'], p['sido']}): e.append('h1sub 에 지역 이름')
            if subs[sub] > 1: e.append('h1sub 가 다른 글과 같음')
            if len(sents(w['lead'])) != 2: e.append(f"lead {len(sents(w['lead']))}문장")
            if w['summary'].count(kw) != 1: e.append(f"summary 키워드 {w['summary'].count(kw)}번")
            if not 7 <= len(sec) <= 8: e.append(f'절 {len(sec)}개')
            hk = [i for i, x in enumerate(sec) if kw in x['h']]
            if hk != [0, len(sec) - 1]: e.append(f'키워드 든 절 제목 위치 {hk}(첫 절·마지막 절만)')
            qh = sum(x['h'].rstrip().endswith('?') for x in sec[1:-1])
            if not 1 <= qh <= 2: e.append(f'질문형 절 {qh}개(1~2개)')
            for x in sec:
                ss = sents(x['p'])
                if not 3 <= len(ss) <= 6: e.append(f"문단 {len(ss)}문장 | {x['h'][:14]}")
                if ss and CONJ.match(ss[0]): e.append(f"접속어로 시작 | {x['h'][:14]}")
                ends = Counter(re.sub(r'[.?!]$', '', t).split(' ')[-1] for t in ss)
                if max(ends.values(), default=0) >= 3: e.append(f"같은 끝맺음 3회 | {x['h'][:14]}")
            if len(faq) != 5 or len({x['q'] for x in faq}) != 5: e.append('FAQ 5개 아님')
            for x in faq:
                if not 2 <= len(sents(x['a'])) <= 4: e.append(f"FAQ 답 {len(sents(x['a']))}문장 | {x['q'][:14]}")
                if len(re.split(r'(?<=[.?!])\s+', x['a'])[0]) < 14: e.append(f"FAQ 답 첫 문장 짧음 | {x['q'][:14]}")
            body = ' '.join([w['summary']] + [t for x in sec for t in (x['h'], x['p'])] + [t for x in faq for t in (x['q'], x['a'])])
            full = w['lead'] + ' ' + body
            if not 3 <= body.count(kw) <= 6: e.append(f'키워드 {body.count(kw)}번(3~6)')
            r = full.replace(kw, '').count(p['label']) + body.count(kw)
            if not 3 <= r <= 12: e.append(f'지역 이름 {r}번(3~12)')
            if not 1600 <= nsp(full) <= 2100: e.append(f'분량 {nsp(full)}자(1,600~2,100)')
            m = BAN.search(re.sub(r'\d[\d,]*\s*세대|\d+\s*곳|20\d\d년( \d+월)?', '', full + sub))   # 지역 사실의 세대 수·행정동 수·기준 연월은 숫자를 쓴다
            if m: e.append(f'금지 표현 "{m.group(0)}"')
            if p['word'] != '저신용중고차' and re.search(r'저신용|신용회복|파산|할부 ?구입', full): e.append('저신용·할부구입 이야기는 저신용중고차 글에만')
            if '"' in full or '\n' in full: e.append('따옴표·줄바꿈')
            al = [s for t in texts(w) for s in sents(t)]
            if len(set(al)) != len(al): e.append('같은 문장 두 번')
            d = docs[p['slug']]; shared = sum(where[s] > 1 for s in d) / max(1, len(d))
            if shared > 0.3: e.append(f'다른 글에도 있는 문장 {shared:.0%}(30% 이하)')
        except (KeyError, TypeError) as ex: e.append(f'필드 빠짐 {ex}')
        if e: bad.append(f"{p['seq']} {kw}: " + ' / '.join(e))
        else: ok.append(p['slug'])
    return ok, bad
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    ok, bad = check(*((int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else ()))
    print(f'점검 {len(ok) + len(bad)}쪽 · 통과 {len(ok)} · 미달 {len(bad)}')
    for b in bad[:60]: print(' -', b)
    sys.exit(1 if bad else 0)
