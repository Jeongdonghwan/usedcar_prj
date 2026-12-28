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
BAN = re.compile(r'현금|가르는|갈립니다|갈리는|좌우합니다|최고|(?<![사참신])고가|비싸게|더 받|웃돈|높은 (값|가격|금액)|최저|1위|전문가|완벽|100%|24시|베테랑|후기|보증(?!금)|환불|승인(률| 가능|됩니다|해)|금리|무조건|전액|\d[\d,]*\s*(원(?!부)|만원|만 원|%|건|대|년 경력|분 ?안|시간 ?안)|\d{2,4}-\d{3,4}|징크맨|울동네')
CONJ = re.compile(r'^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)')
# 절 본문의 표시 문법(components/Rich.tsx: 줄바꿈 = 문단, '1. '·'- ' = 목록, '|' = 표, [글자](키워드) = 링크)을 걷어낸 글
flat = lambda t: re.sub(r'\s*\n\s*', ' ', re.sub(r'(?m)^\s*(\d+\.|-)\s+|^\|[\s:|-]+\|$|\|', ' ', re.sub(r'\[([^\]]+)\]\([^)]+\)', r'\1', t))).strip()
def texts(w): return [w['lead'], w['summary']] + [flat(x['p']) for x in w['sections']] + [x['a'] for x in w['faq']]
REPS = None
def v2(w, kw, e):
    """v: 2 인 글(2026-12-24 '블로그처럼'): 스킬 composer-patterns 에 있는 것만 잰다 — 절 7~8(§5-7 4·9), 절마다 4문장 이상·문단 6문장 이하(§5-4),
    키워드 든 절 제목 2개 이하·키워드 20회 이하(§5-6), FAQ 5·답 3문장 이상(§5-4), 접속어 시작·같은 끝맺음 3회(§5-6). 우리가 덧붙였던 분량 상한·lead 2문장·키워드 하한·지역 이름 횟수는 재지 않는다."""
    sec, faq = w['sections'], w['faq']
    if re.search(r'\d[\d,]*\s*(곳|개 ?단지|세대)', json.dumps(w, ensure_ascii=False)): e.append('단지·세대 수 숫자(통계 나열 금지 — 숫자 없이 쓸모 있는 말로)')
    e += [f"링크만 모은 절 | {x['h'][:12]}" for x in sec if re.search(r'읽을|읽어 볼|바로가기', x['h'])]
    if not 1 <= len(sents(w['lead'])) <= 3: e.append(f"lead {len(sents(w['lead']))}문장(1~3)")
    if not 7 <= len(sec) <= 8: e.append(f'절 {len(sec)}개')
    if sum(kw in x['h'] for x in sec) > 2: e.append('키워드 든 절 제목 3개 이상')
    if not any(x['h'].rstrip().endswith('?') for x in sec): e.append('질문형 절 없음')
    for x in sec:
        lines = [l.strip() for l in x['p'].split('\n') if l.strip() and not l.strip().startswith('|')]
        paras = [flat(l) for l in lines if not re.match(r'(\d+\.|-)\s', l)]
        if sum(len(sents(flat(l))) or 1 for l in lines) < 4: e.append(f"절 4문장 미만 | {x['h'][:14]}")
        if paras and CONJ.match(paras[0]): e.append(f"접속어로 시작 | {x['h'][:14]}")
        for t in paras:
            ss = sents(t)
            if len(ss) > 6: e.append(f"문단 {len(ss)}문장(6 넘으면 나눈다) | {x['h'][:14]}")
            if max(Counter(re.sub(r'[.?!]$', '', q).split(' ')[-1] for q in ss).values(), default=0) >= 3: e.append(f"같은 끝맺음 3회 | {x['h'][:14]}")
    if len(faq) != 5 or len({x['q'] for x in faq}) != 5: e.append('FAQ 5개 아님')
    for x in faq:
        if len(sents(x['a'])) < 3: e.append(f"FAQ 답 {len(sents(x['a']))}문장(3 이상) | {x['q'][:14]}")
        if len(re.split(r'(?<=[.?!])\s+', x['a'])[0]) < 14: e.append(f"FAQ 답 첫 문장 짧음 | {x['q'][:14]}")
        if '\n' in x['a'] or '](' in x['a']: e.append('FAQ 답에 줄바꿈·링크')
    full = ' '.join(texts(w) + [x['h'] for x in sec] + [x['q'] for x in faq])
    if nsp(full) < 1300: e.append(f'분량 {nsp(full)}자(공백 빼고 1,300 이상 — 빈말로 채우지 않는다)')
    if not 1 <= full.count(kw) <= 20: e.append(f'키워드 {full.count(kw)}번(1~20)')
    if nsp(full) < 1600: e.append(f'분량 {nsp(full)}자(1,600 이상)')
    end = Counter('요' if re.search(r'[요죠][.?!]?$', q) else '다' for t in texts(w) for q in sents(t))
    if min(end['요'], end['다']) > 1: e.append(f"말투 섞임(~요 {end['요']} · ~다 {end['다']})")
    if '"' in full or '\n' in w['lead'] + w['summary']: e.append('따옴표·줄바꿈')
    global REPS
    if REPS is None: from group_job import reps; REPS = reps()
    to = [t for x in sec for t in re.findall(r'\]\(([^)]+)\)', x['p'])]
    if not 2 <= len(to) <= 3: e.append(f'본문 링크 {len(to)}개(2~3)')
    e += [f'링크가 대표 키워드가 아님 ({t})' for t in to if t not in REPS or t == kw]
    return full
CONTACT_RE = re.compile(r'\d{2,4}-\d{3,4}')
def v3(w, kw, e):
    """v: 3 — 풀린 형식(사용자 결정 2026-12-27, 키워드 글만): 제목 '키워드, 질문? 답' 40자, 절 4~7, FAQ 3~5, 공백 빼고 1,300자 이상(2026-12-28), 설명(desc)은 편마다 직접 쓴 45~80자.
    지역 정보 두 가지 이상·'지역 이름을 바꿔도 맞는가'는 자동으로 못 재므로 읽어서 본다."""
    sec, faq = w['sections'], w['faq']
    if len(f"{kw}, {w['h1sub']}") > 40: e.append(f"제목 '{kw}, {w['h1sub']}' {len(kw) + 2 + len(w['h1sub'])}자(40 이하)")
    if not re.fullmatch(r'[^?]{4,}\? ?[^?]{4,}', w['h1sub']): e.append("h1sub 는 '질문? 답' 꼴(물음표 하나, 뒤에 답)")
    d = w.get('desc', '')
    if not 45 <= len(d) <= 80: e.append(f'desc {len(d)}자(45~80, 편마다 직접 쓴다)')
    if CONTACT_RE.search(d) or len(re.findall(r'중고차[가-힣]+|내차팔기|수출차매입|차량매입', d)) >= 4: e.append('desc 에 전화·키워드 나열')   # 사실을 늘어놓는 쉼표(연식, 주행거리, …)는 세지 않는다(2026-12-28)
    if not re.search(r'중고차|내차|수출|매입|폐차|차량', d): e.append('desc 에 업종 말 없음')
    if re.search(r'\d[\d,]*\s*(개 ?단지|세대)', json.dumps(w, ensure_ascii=False)): e.append('단지·세대 수 숫자')
    e += [f"링크만 모은 절 | {x['h'][:12]}" for x in sec if re.search(r'읽을|읽어 볼|바로가기', x['h'])]
    if not 1 <= len(sents(w['lead'])) <= 3: e.append(f"lead {len(sents(w['lead']))}문장(1~3)")
    if not 4 <= len(sec) <= 7: e.append(f'절 {len(sec)}개(4~7)')
    if sum(kw in x['h'] for x in sec) > 2: e.append('키워드 든 절 제목 3개 이상')
    for x in sec:
        paras = [flat(l) for l in (l.strip() for l in x['p'].split('\n')) if l and not l.startswith('|') and not re.match(r'(\d+\.|-)\s', l)]
        if paras and CONJ.match(paras[0]): e.append(f"접속어로 시작 | {x['h'][:14]}")
        for t in paras:
            ss = sents(t)
            if len(ss) > 6: e.append(f"문단 {len(ss)}문장(6 넘으면 나눈다) | {x['h'][:14]}")
            if max(Counter(re.sub(r'[.?!]$', '', q).split(' ')[-1] for q in ss).values(), default=0) >= 3: e.append(f"같은 끝맺음 3회 | {x['h'][:14]}")
    if not 3 <= len(faq) <= 5 or len({x['q'] for x in faq}) != len(faq): e.append(f'FAQ {len(faq)}개(3~5)·같은 질문')
    for x in faq:
        if '\n' in x['a'] or '](' in x['a']: e.append('FAQ 답에 줄바꿈·링크')
    full = ' '.join(texts(w) + [x['h'] for x in sec] + [x['q'] for x in faq] + [d])
    if nsp(full) < 1300: e.append(f'분량 {nsp(full)}자(공백 빼고 1,300 이상 — 빈말로 채우지 않는다)')
    if not 1 <= full.count(kw) <= 20: e.append(f'키워드 {full.count(kw)}번(1~20)')
    end = Counter('요' if re.search(r'[요죠][.?!]?$', q) else '다' for t in texts(w) for q in sents(t))
    if min(end['요'], end['다']) > 1: e.append(f"말투 섞임(~요 {end['요']} · ~다 {end['다']})")
    if '"' in full or '\n' in w['lead'] + w['summary']: e.append('따옴표·줄바꿈')
    global REPS
    if REPS is None: from group_job import reps; REPS = reps()
    to = [t for x in sec for t in re.findall(r'\]\(([^)]+)\)', x['p']) if not t.startswith('http')]
    if len(to) > 3: e.append(f'본문 링크 {len(to)}개(3 이하)')
    e += [f'링크가 대표 키워드가 아님 ({t})' for t in to if t not in REPS or t == kw]
    return full
def check(a=1, c=10**9):
    pages = queue(); bad, subs, docs, ok = [], Counter(), {}, []
    # 공개된 wave 1 쪽(조합기 글)을 새로 쓴 파일도 같이 본다 — queue() 는 wave 2 이상만 준다. seq 는 90000번대
    pages += [dict(p, slug=p['slug'].split('/')[-1], seq=90000 + p['n'], h1max=40 - len(p['kw']) - 1) for p in json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages'] if p['wave'] == 1]
    for p in pages:
        f = ROOT / f"content/pages/{p['slug']}.json"
        if not f.exists(): continue
        try: w = json.loads(f.read_text(encoding='utf-8')); docs[p['slug']] = set(s for t in texts(w) for s in sents(t)); subs[w.get('h1sub', '')] += 1; subs.update(['Q:' + w.get('h1sub', '').split('?')[0], 'D:' + w.get('desc', '')] if w.get('v') == 3 else [])
        except Exception as e: bad.append(f"{p['seq']} {p['kw']}: JSON·필드 깨짐 {e}"); continue
        p['w'] = w
    where = Counter(s for d in docs.values() for s in d)
    for p in pages:
        if 'w' not in p or not (a <= p['seq'] < a + c): continue
        w, e, kw = p['w'], [], p['kw']
        try:
            sub, sec, faq = w['h1sub'], w['sections'], w['faq']
            if w.get('v') != 3 and not 8 <= len(sub) <= p['h1max']: e.append(f"h1sub {len(sub)}자(8~{p['h1max']})")
            if any(x in sub for x in {p['place'], p['label'], p['sido']}): e.append('h1sub 에 지역 이름')
            if subs[sub] > 1: e.append('h1sub 가 다른 글과 같음')
            if w.get('v') == 2: full = v2(w, kw, e)
            if w.get('v') == 3:
                full = v3(w, kw, e)
                if subs['Q:' + sub.split('?')[0]] > 1: e.append('제목의 질문이 다른 글과 같음')
                if subs['D:' + w.get('desc', '')] > 1: e.append('desc 가 다른 글과 같음')
            if w.get('v') not in (2, 3) and len(sents(w['lead'])) != 2: e.append(f"lead {len(sents(w['lead']))}문장")
            if w.get('v') not in (2, 3):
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
            if w.get('v') not in (2, 3) and ('"' in full or '\n' in full): e.append('따옴표·줄바꿈')
            al = [s for t in texts(w) for s in sents(t)]
            if len(set(al)) != len(al): e.append('같은 문장 두 번')
            d = docs[p['slug']]; shared = sum(where[s] > 1 for s in d) / max(1, len(d))
            lim = 0.2 if w.get('v') == 3 else 0.3
            if shared > lim: e.append(f'다른 글에도 있는 문장 {shared:.0%}({lim:.0%} 이하)')
        except (KeyError, TypeError) as ex: e.append(f'필드 빠짐 {ex}')
        if e: bad.append(f"{p['seq']} {kw}: " + ' / '.join(e))
        else: ok.append(p['slug'])
    return ok, bad
if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    if len(sys.argv) > 2 and sys.argv[1] == '--city':   # 그 지역 글의 미달만 전부 보여 준다: check_written.py --city "안산 단원"
        ok, bad = check()
        kws = {p['kw'] for p in json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages'] if p['city'] == sys.argv[2]}
        mine = [b for b in bad if b.split(': ')[0].split(' ', 1)[1] in kws]
        print(f'전체 {len(ok) + len(bad)}쪽 · 미달 {len(bad)} | {sys.argv[2]} 미달 {len(mine)}')
        for b in mine: print(' -', b)
        sys.exit(1 if mine else 0)
    ok, bad = check(*((int(sys.argv[1]), int(sys.argv[2])) if len(sys.argv) > 2 else ()))
    print(f'점검 {len(ok) + len(bad)}쪽 · 통과 {len(ok)} · 미달 {len(bad)}')
    for b in bad[:60]: print(' -', b)
    sys.exit(1 if bad else 0)
