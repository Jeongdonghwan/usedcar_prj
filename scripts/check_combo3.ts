// 새 조합기(lib/combo3.ts) 점검 — npx tsx scripts/check_combo3.ts [--facts] [--ends] [--show <키워드 주소>] [--samples <주소,주소,…>]
// (가) v 3 구조 기준(scripts/check_written.py 의 v3()·BAN 을 옮김) 미달 수
// (나) 겹침: 지역 이름(place·label·full·city·시도·읍면동 이름)을 지운 뒤 문장 단위로 '다른 조합기 쪽에도 있는 문장' 비율 — 전체 / 같은 시·군 안. 옛 조합기(lib/combo.ts)도 같은 방법으로 잰다.
// 대상(--scope): draw = 글 파일(content/pages)이 없고 wave 2 이상인 쪽 = 새 조합기가 실제로 그리는 쪽 · nofile(기본) = 글 파일 없는 쪽 전부(wave 1 포함, data/method.json 의 'c' 와 같다) · c = data/method.json 의 'c' 쪽
// (다) 두 쪽 사이 겹침: 무작위 쌍 3,000개의 같은 문장 비율(공통 문장 수 ÷ 두 쪽 문장 수 평균) — 전체 / 같은 시·군 / 같은 동. --vars = 문장 자리별 변형 수.
import fs from 'fs';
import path from 'path';
import { ALL_PAGES, type Page } from '../lib/data';
import { composed } from '../lib/combo';
import { composed3, FACTS, STAT, hasFile, hasDong, toYo, type Combo3 } from '../lib/combo3';
import { TOPICS } from '../lib/combo3-text';
import regions from '../data/regions.json';

const arg = (k: string) => { const i = process.argv.indexOf(k); return i < 0 ? undefined : process.argv[i + 1] ?? ''; };
const M = JSON.parse(fs.readFileSync('data/method.json', 'utf8')).pages as Record<string, string>;
const REG = regions as unknown as Record<string, { full: string; dongs: string[] }>;
const scope = arg('--scope') || 'nofile';
const noFile = ALL_PAGES.filter((p) => !hasFile(p));
const pages = scope === 'c' ? ALL_PAGES.filter((p) => M[p.slug] === 'c') : scope === 'nofile' ? noFile : noFile.filter((p) => p.wave >= 2);
const nsp = (t: string) => t.replace(/\s/g, '').length;
const sents = (t: string) => t.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter((x) => x.length > 8);
const flat = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1').replace(/^\s*(\d+\.|-)\s+|^\|[\s:|-]+\|$|\|/gm, ' ').replace(/\s*\n\s*/g, ' ').trim();
const BAN = /현금|가르는|갈립니다|갈리는|좌우합니다|최고|(?<![사참])고가|비싸게|더 받|웃돈|높은 (값|가격|금액)|최저|1위|전문가|완벽|100%|24시|베테랑|후기|보증(?!금)|환불|승인(률| 가능|됩니다|해)|금리|무조건|전액|\d[\d,]*\s*(원|만원|만 원|%|건|대|년 경력|분 ?안|시간 ?안)|\d{2,4}-\d{3,4}|징크맨|울동네/;
const CONJ = /^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)/;
type W = { h1sub: string; desc?: string; lead: string; summary: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] };
const texts = (w: W) => [w.lead, w.summary, ...w.sections.map((x) => flat(x.p)), ...w.faq.map((x) => x.a)];

if (arg('--facts') !== undefined) { for (const [k, v] of Object.entries(FACTS)) { console.log(`## ${k}`); for (const f of v) { console.log(`  [${f.kinds.join('·')}] ${f.title} — ${f.org} (${f.date})${f.addr ? ' @' + f.addr : ''}`); for (const s of f.sents) console.log('     ', s); } } process.exit(0); }
if (arg('--ends') !== undefined) {
  const seen = new Map<string, string>();
  const all = JSON.stringify(TOPICS) + fs.readFileSync('lib/combo3-more.ts', 'utf8') + Object.values(FACTS).flat().flatMap((f) => f.sents).join(' ');
  for (const m of all.matchAll(/([가-힣]+니다)(?=[.(\n'\]|]|$)/g)) seen.set(m[1], toYo(m[1]));
  console.log([...seen].map(([a, b]) => `${a}→${b}`).join('  ')); process.exit(0);
}

const out = new Map<string, Combo3>();
const bad: string[] = []; const kinds = new Map<string, number>();
const add = (p: Page, e: string[]) => { if (e.length) { bad.push(`${p.kw}: ${e.join(' / ')}`); for (const x of e) { const k = x.split(/[ (|"']/)[0]; kinds.set(k, (kinds.get(k) || 0) + 1); } } };
const descs = new Map<string, number>();
for (const p of pages) { const w = composed3(p); out.set(p.slug, w); descs.set(w.desc, (descs.get(w.desc) || 0) + 1); }
const lens: number[] = [], nsec: number[] = [], nfaq: number[] = [];
for (const p of pages) {
  const w = out.get(p.slug)!, e: string[] = [], kw = p.kw, sec = w.sections, faq = w.faq, d = w.desc;
  if (`${kw}, ${w.h1sub}`.length > 40) e.push(`제목40자초과 ${kw.length + 2 + w.h1sub.length}`);
  if (!/^[^?]{4,}\? ?[^?]{4,}$/.test(w.h1sub)) e.push('h1sub꼴');
  if ([p.place, p.label, p.sido].some((x) => w.h1sub.includes(x))) e.push('h1sub지역이름');
  if (d.length < 45 || d.length > 80) e.push(`desc길이 ${d.length}`);
  if (/\d{2,4}-\d{3,4}/.test(d) || d.split(',').length + d.split('·').length - 2 >= 4) e.push('desc나열');
  if ((descs.get(d) || 0) > 1) e.push('desc중복');
  if (!/중고차|내차|수출|매입|폐차/.test(d) || ![p.place, p.label, p.city, ...p.city.split(' '), p.sido].some((x) => x && d.includes(x)) || /\d{2,4}-\d{3,4}|주소는|\d+번?길|[로길] \d|20\d\d[.년] ?\d+월?|\d+월 \d+일|누리집/.test(d)) e.push(`desc규칙(업종말·지역·주소날짜) | ${d}`);
  const json = JSON.stringify(w);
  if (/\d[\d,]*\s*(개 ?단지|세대)/.test(json)) e.push('세대숫자');
  const nl = sents(w.lead).length; if (nl < 1 || nl > 3) e.push(`lead문장수 ${nl}`);
  if (sec.length < 4 || sec.length > 7) e.push(`절수 ${sec.length}`);
  if (sec.filter((x) => x.h.includes(kw)).length > 2) e.push('키워드제목3개');
  const qh = sec.filter((x) => x.h.trim().endsWith('?')).length; if (qh < 1 || qh > 3) e.push(`질문형제목 ${qh}`);
  if (new Set(sec.map((x) => x.h)).size !== sec.length) e.push('소제목겹침');
  for (const x of sec) {
    const paras = x.p.split('\n').map((l) => l.trim()).filter((l) => l && !l.startsWith('|') && !/^(\d+\.|-)\s/.test(l)).map(flat);
    if (paras[0] && CONJ.test(paras[0])) e.push(`접속어시작 | ${x.h}`);
    for (const t of paras) {
      const ss = sents(t); if (ss.length > 6) e.push(`문단6문장초과 | ${x.h}`);
      const c = new Map<string, number>(); for (const q of ss) { const k = q.replace(/[.?!]$/, '').split(' ').pop()!; c.set(k, (c.get(k) || 0) + 1); }
      if (Math.max(0, ...c.values()) >= 3) e.push(`같은끝맺음3회 | ${x.h}`);
    }
  }
  if (faq.length < 3 || faq.length > 5 || new Set(faq.map((x) => x.q)).size !== faq.length) e.push(`FAQ수 ${faq.length}`);
  for (const x of faq) { if (/\n|\]\(/.test(x.a)) e.push('FAQ줄바꿈'); if (x.a.split(/(?<=[.?!])\s+/)[0].length < 14) e.push(`FAQ첫문장짧음 | ${x.q}`); }
  const tx = texts(w);
  const full = [...tx, ...sec.map((x) => x.h), ...faq.map((x) => x.q), d].join(' ');
  const L = nsp(full); lens.push(L); nsec.push(sec.length); nfaq.push(faq.length);
  if (L < 1300) e.push(`분량 ${L}`);
  const kc = full.split(kw).length - 1; if (kc < 1 || kc > 20) e.push(`키워드횟수 ${kc}`);
  let yo = 0, da = 0; for (const t of tx) for (const q of sents(t)) /[요죠](\([^()]*\))?[.?!]?$/.test(q) ? yo++ : da++;
  if (Math.min(yo, da) > 1) e.push(`말투섞임 요${yo}·다${da}`);
  if (/["“”]/.test(full) || /\n/.test(w.lead + w.summary)) e.push('따옴표줄바꿈');
  const m = (full + w.h1sub).replace(/\d[\d,]*\s*세대|\d+\s*곳|20\d\d년( \d+월)?/g, '').match(BAN); if (m) e.push(`금지표현 "${m[0]}" …${(full.match(new RegExp(`.{0,14}${m[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}.{0,8}`)) || [''])[0]}`);
  if (p.word !== '저신용중고차' && /저신용|신용회복|파산|할부 ?구입/.test(full)) e.push('저신용낱말');
  const al = tx.flatMap(sents); if (new Set(al).size !== al.length) e.push(`같은문장두번 | ${al.find((s, i) => al.indexOf(s) !== i)}`);
  if (/당일/.test(full + w.h1sub)) e.push('당일');
  { const hd = [...sents(w.lead), ...sents(w.summary), ...sec.map((x) => sents(flat(x.p))[0] || ''), ...faq.map((x) => sents(x.a)[0] || '')].find((s) => /^(을|를|가|은|는|도|와|과|에|에서|으로|로|및|그리고|하고|이고|이며)\s|^\S*(하고|되고|있고|없고|하며|이며|가능하고),|^[가-힣]+ 수 (있고|없고),|^(가능하고|됩니다|합니다)/.test(s)); if (hd) e.push(`주어없는시작 | ${hd}`); }   // 조각을 이은 문장이 조사·연결어미로 시작하는 것(summary 둘째 문장 = 질문 답 첫 문장)
  if (/\{[a-z]+|\[[^\]]*\||\]|undefined|NaN|\u0001|\+ /.test(full + w.h1sub)) e.push(`자리표남음 …${((full + w.h1sub).match(/.{0,12}(\{[a-z]+|\[|\]|undefined|NaN|\+ ).{0,8}/) || [''])[0]}`);
  if (/니다 [가-힣]/.test(tx.join(' ').replace(/니다\. /g, ''))) e.push(`이어붙이기실패 …${(tx.join(' ').match(/.{0,10}니다 [가-힣].{0,6}/) || [''])[0]}`);
  if (/(을를|를을|은는|는은|으로로|  |\.\.| ,|이에요요|예요요)/.test(full)) e.push(`조사의심 …${(full.match(/.{0,10}(을를|를을|은는|는은|으로로|  |\.\.| ,).{0,6}/) || [''])[0]}`);
  add(p, e);
}
const st = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return `평균 ${(s.reduce((x, y) => x + y, 0) / s.length).toFixed(1)} · 중앙 ${s[s.length >> 1]} · 최소 ${s[0]} · 최대 ${s[s.length - 1]}`; };
console.log(`범위 ${scope}: ${pages.length}쪽 (동 ${pages.filter((p) => p.unit === '동').length} · 시·군 ${pages.filter((p) => p.unit === '시·군').length} · 시·도 ${pages.filter((p) => p.unit === '시·도').length}) — 글 파일 없는 쪽 전부 ${noFile.length}, 그중 wave 1(옛 조합기로 그림) ${noFile.filter((p) => p.wave === 1).length} · 배정 ${['w', 'c', 'h'].map((k) => k + ' ' + pages.filter((p) => M[p.slug] === k).length).join(' / ')}`);
console.log(`조합기 쪽 ${pages.length} (wave1 ${pages.filter((p) => p.wave === 1).length}) · 분량(공백 뺌) ${st(lens)} · 절 ${st(nsec)} · 질문 ${st(nfaq)}`);
console.log(`(가) 구조 미달 ${bad.length}쪽`, Object.fromEntries(kinds)); for (const b of bad.slice(0, 25)) console.log('  -', b);

// 질문·지역 자료 통계
const byCity = new Map<string, Page[]>(); for (const p of pages) (byCity.get(p.city) || byCity.set(p.city, []).get(p.city)!).push(p);
let dupQ = 0, dupA = 0; const allQ = new Set<string>(), allA = new Set<string>();
for (const ps of byCity.values()) {
  const q = new Map<string, number>(), a = new Map<string, number>();
  for (const p of ps) { const w = out.get(p.slug)!; const k = w.h1sub.split('?')[0]; q.set(k, (q.get(k) || 0) + 1); a.set(w._!.angle, (a.get(w._!.angle) || 0) + 1); allQ.add(k); allA.add(w._!.angle.replace(/^F:\d+:/, 'F:')); }
  for (const p of ps) { const w = out.get(p.slug)!; if (q.get(w.h1sub.split('?')[0])! > 1) dupQ++; if (a.get(w._!.angle)! > 1) dupA++; }
}
const noFact = pages.filter((p) => !out.get(p.slug)!._!.facts), noData = pages.filter((p) => !FACTS[p.city]);
console.log(`질문: 글귀 ${allQ.size}가지 · 주제 ${TOPICS.length}개 + 지역 사실 항목 종류. 같은 시·군 안에서 질문 글귀가 겹친 쪽 ${dupQ} · 주제(뜻)가 겹친 쪽 ${dupA}`);
console.log(`지역 자료: 자료 있는 시·군 ${Object.keys(FACTS).length}곳 · 지역 사실이 한 건도 안 든 쪽 ${noFact.length} (그중 시·군 자료가 아예 없는 쪽 ${noData.length}: ${[...new Set(noData.map((p) => p.city))].join('·')})`);
{ const dg = pages.filter((p) => p.unit === '동'); console.log(`동 사실: 동 쪽 ${dg.length} 가운데 동 사실 절이 든 쪽 ${dg.filter((p) => out.get(p.slug)!._!.dong).length} · 동 자료가 있는 동 쪽 ${dg.filter(hasDong).length}`); }
{
  const hc = new Map<string, number>(), dc = new Map<string, number>();
  for (const p of pages) { const w = out.get(p.slug)!; hc.set(w.h1sub, (hc.get(w.h1sub) || 0) + 1); dc.set(w.desc, (dc.get(w.desc) || 0) + 1); }
  const top = [...hc.entries()].sort((a, b) => b[1] - a[1]);
  const nounEnd = [...hc.keys()].filter((h) => !/다$/.test(h.split('? ')[1] || '')).length;
  console.log(`제목: h1sub ${hc.size}종 · 가장 많이 쓰인 제목 ${top[0][1]}쪽("${top[0][0]}") · 상위 10종 합 ${top.slice(0, 10).reduce((n, x) => n + x[1], 0)}쪽 · 답이 서술로 끝나지 않는 제목 ${nounEnd}종 | description ${dc.size}종 · 다른 쪽과 같은 description 을 쓴 쪽 ${[...dc.values()].filter((n) => n > 1).reduce((a, b) => a + b, 0)}`);
  if (process.argv.includes('--titles')) for (const [h, n] of top.slice(0, 40)) console.log(`  ${n}  ${h}`);
}
console.log(`말투: 해요체 ${pages.filter((p) => out.get(p.slug)!._!.tone === '해요체').length} · 합니다체 ${pages.filter((p) => out.get(p.slug)!._!.tone !== '해요체').length} · 제목 중심이 지역 사실인 쪽 ${pages.filter((p) => out.get(p.slug)!._!.angle.startsWith('F:')).length}`);

// (나) 겹침
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const strip = (p: Page, t: string) => {
  const r = REG[p.place] || REG[p.city];
  const names = [...new Set([p.place, p.label, ...p.full.split(' '), ...p.city.split(' '), p.sido, r?.full, ...(r?.full?.split(' ') || []), ...(r?.dongs || []), p.city + '시', p.city + '군', '경기도', '충청남도', '충청북도', '인천광역시'].filter((x): x is string => !!x && x.length > 1))].sort((a, b) => b.length - a.length);
  return t.replace(new RegExp(names.map(esc).join('|'), 'g'), '○');
};
function overlap(name: string, get: (p: Page) => W, pages: Page[]) {
  const byCity = new Map<string, Page[]>(); for (const p of pages) (byCity.get(p.city) || byCity.set(p.city, []).get(p.city)!).push(p);
  const S = new Map<string, Set<string>>(), G4 = new Map<string, Set<string>>();
  const cnt = new Map<string, number>(), cc = new Map<string, number>(), g4 = new Map<string, number>();
  for (const p of pages) {
    const w = get(p); const ss = new Set(texts(w).flatMap((t) => sents(strip(p, t)))); S.set(p.slug, ss);
    for (const s of ss) { cnt.set(s, (cnt.get(s) || 0) + 1); const k = `${p.city}|${s}`; cc.set(k, (cc.get(k) || 0) + 1); }
    const wd = strip(p, texts(w).join(' ')).split(/\s+/); const gs = new Set<string>(); for (let i = 0; i + 4 <= wd.length; i++) gs.add(wd.slice(i, i + 4).join(' ')); G4.set(p.slug, gs);
    for (const x of gs) g4.set(x, (g4.get(x) || 0) + 1);
  }
  const all: number[] = [], city: number[] = [], gram: number[] = [];
  for (const p of pages) {
    const ss = [...S.get(p.slug)!];
    all.push(ss.filter((s) => cnt.get(s)! > 1).length / ss.length);
    if (byCity.get(p.city)!.length > 1) city.push(ss.filter((s) => cc.get(`${p.city}|${s}`)! > 1).length / ss.length);
    const gs = [...G4.get(p.slug)!]; gram.push(gs.filter((x) => g4.get(x)! > 1).length / gs.length);
  }
  const f = (a: number[]) => { const s = [...a].sort((x, y) => x - y); return `평균 ${(100 * s.reduce((x, y) => x + y, 0) / s.length).toFixed(1)}% · 중앙 ${(100 * s[s.length >> 1]).toFixed(1)}% · 최대 ${(100 * s[s.length - 1]).toFixed(1)}%`; };
  let seed = 12345; const rnd = (n: number) => { seed = (Math.imul(seed, 1103515245) + 12345) >>> 0; return (seed >>> 8) % n; };
  const pair = (a: Page, b: Page) => { const A = S.get(a.slug)!, B = S.get(b.slug)!; let c = 0; for (const x of A) if (B.has(x)) c++; return c / ((A.size + B.size) / 2); };
  const grp = (key: (p: Page) => string, ps: Page[]) => { const m = new Map<string, Page[]>(); for (const p of ps) (m.get(key(p)) || m.set(key(p), []).get(key(p))!).push(p); return ps.filter((p) => m.get(key(p))!.length > 1).map((p) => [p, m.get(key(p))!] as [Page, Page[]]); };
  const sample = (cand: [Page, Page[]][]) => { const r: number[] = []; if (!cand.length) return r; for (let i = 0; i < 3000; i++) { const [a, g] = cand[rnd(cand.length)]; let b = g[rnd(g.length)]; if (b === a) b = g[(g.indexOf(a) + 1) % g.length]; r.push(pair(a, b)); } return r; };
  const pf = (a: number[]) => (a.length ? `평균 ${(100 * a.reduce((x, y) => x + y, 0) / a.length).toFixed(1)}% · 최대 ${(100 * Math.max(...a)).toFixed(1)}%` : '쌍 없음');
  const pAll = sample(pages.map((p) => [p, pages] as [Page, Page[]])), pCity = sample(grp((p) => p.city, pages)), pDong = sample(grp((p) => p.place, pages.filter((p) => p.unit === '동')));
  console.log(`(다) ${name} — 무작위 두 쪽 사이 같은 문장(쌍 3,000개씩): 전체 ${pf(pAll)} | 같은 시·군 ${pf(pCity)} | 같은 동 ${pf(pDong)}`);
  console.log(`(나) ${name} — 다른 조합기 쪽에도 있는 문장: 전체 ${f(all)} | 같은 시·군 안 ${f(city)} | (참고) 다른 쪽에도 있는 4어절 조각 ${f(gram)} | 서로 다른 문장 ${cnt.size}개`);
}
const hs = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
const rnd100 = [...pages].sort((a, b) => hs(a.slug) - hs(b.slug)).slice(0, 100);
const quick = arg('--quick') !== undefined;   // --quick = 옛 조합기·부분 집합 재기를 건너뛴다
for (const [nm, ps] of [['전체 ' + pages.length + '쪽', pages], ['2차 묶음(wave 2) ' + pages.filter((p) => p.wave === 2).length + '쪽', pages.filter((p) => p.wave === 2)], ['무작위 100쪽', rnd100]] as [string, Page[]][]) {
  if (quick && ps !== pages) continue;
  if (!quick) overlap(`옛 조합기 · ${nm}`, (p) => composed(p), ps);
  overlap(`새 조합기 · ${nm}`, (p) => out.get(p.slug)!, ps);
}

if (arg('--vars') !== undefined) {
  const pos = [...STAT].filter(([k]) => !/^(tailNone|dk2?:|T:\w+:d\d)/.test(k));   // 설명(desc) 후보용 자리는 뺀다
  const v = pos.map(([, x]) => x.V).sort((a, b) => a - b);
  console.log(`문장 자리 ${pos.length}개 · 자리별 변형 수 중앙 ${v[v.length >> 1]} · 최소 ${v[0]} · 최대 ${v[v.length - 1]} · 6벌 미만 ${v.filter((x) => x < 6).length}개 · 변형 합계 ${v.reduce((a, b) => a + b, 0)}`);
  console.log('쓰임 ÷ 변형이 큰 자리(겹침의 원인) 60개:'); for (const [k, x] of pos.sort((a, b) => b[1].n / b[1].V - a[1].n / a[1].V).slice(0, 60)) console.log(`  ${k}  쓰임 ${x.n} · 변형 ${x.V}`);
  console.log('6벌 미만:', pos.filter(([, x]) => x.V < 6).map(([k, x]) => `${k}(${x.V})`).join(' '));
}
const show = arg('--show'); if (show) { const p = ALL_PAGES.find((x) => x.slug === show || x.kw === show); if (p) console.log(JSON.stringify({ kw: p.kw, ...composed3(p) }, null, 1)); }
const sm = arg('--samples');
if (sm) {
  const dir = path.join('research', 'combo3-samples'); fs.mkdirSync(dir, { recursive: true });
  for (const s of sm.split(',')) { const p = ALL_PAGES.find((x) => x.slug === s); if (!p) { console.log('없는 주소', s); continue; } const { _, ...w } = composed3(p); fs.writeFileSync(path.join(dir, `${s}.json`), JSON.stringify(w, null, 2) + '\n'); console.log(`| ${p.kw}, ${w.h1sub} | ${w.desc} | ${_!.tone} · 지역 사실 ${_!.facts} · ${_!.angle} |`); }
}
