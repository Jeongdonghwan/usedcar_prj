// 조합기 글 검사 — 5,500쪽 전부 composed() 를 돌려 형식·겹침을 잰다.  npx tsx scripts/x_combo.ts
import pagesData from '../data/site-pages.json';
import { composed } from '../lib/combo';
import type { Page } from '../lib/data';

const pages = pagesData.pages as unknown as Page[];
const sents = (t: string) => t.split(/(?<=[.?!])\s+/).map((x) => x.trim()).filter((x) => x.length > 8);
const nsp = (t: string) => t.replace(/\s/g, '').length;
const bad = new Map<string, string[]>();
const add = (k: string, v: string) => { (bad.get(k) || bad.set(k, []).get(k)!).push(v); };
const body = new Map<string, Set<string>>();
const lens: number[] = []; const lensSp: number[] = [];
for (const p of pages) {
  let r: ReturnType<typeof composed>;
  try { r = composed(p); } catch (e) { add('예외', `${p.kw} ${(e as Error).message}`); continue; }
  if (r.sections.length !== 8) add('절 8개 아님', p.kw);
  if (r.faq.length !== 5) add('FAQ 5개 아님', p.kw);
  const all = [r.h1sub, r.lead, r.summary, ...r.sections.flatMap((x) => [x.h, x.p]), ...r.faq.flatMap((f) => [f.q, f.a])].join(' ');
  if (/[{}]|undefined|NaN/.test(all)) add('자리표시·undefined 남음', `${p.kw} | ${(all.match(/.{0,15}(\{|\}|undefined|NaN).{0,15}/) || [''])[0]}`);
  if (/가르는|갈립니다/.test(all)) add('금지 낱말', p.kw);
  const len = nsp(r.sections.map((x) => x.p).join('')); lens.push(len);
  const lenSp = r.sections.map((x) => x.p).join(' ').length; lensSp.push(lenSp);
  if (lenSp < 1500) add('본문 1,500자 미만(공백 포함)', `${p.kw} ${lenSp}`);
  for (const x of r.sections) {
    const ss = sents(x.p);
    if (ss.length < 2 || ss.length > 6) add('문단 2~6문장 밖', `${p.kw} | ${x.h}`);
    if (/^(그래서|그래도|그럴 때|그다음|그러면|반대로|다만|이때|이럴 때|또한)/.test(ss[0] || '')) add('문단이 접속어로 시작', `${p.kw} | ${x.h}`);
    const ends = new Map<string, number>(); for (const t of ss) { const e = t.replace(/[.?!]$/, '').split(' ').pop()!; ends.set(e, (ends.get(e) || 0) + 1); }
    for (const [e, c] of ends) if (c >= 3) add('한 문단 같은 끝맺음 3회', `${e} | ${x.h}`);
    if (x.p.split(p.kw).length - 1 > 3) add('한 문단 키워드 3회 초과', p.kw);
  }
  if (new Set(r.sections.map((x) => x.h)).size !== 8) add('소제목 겹침', p.kw);
  for (const f of r.faq) { if (sents(f.a).length < 2) add('FAQ 답 2문장 미만', f.q); if (f.a.split(/(?<=[.?!])\s+/)[0].length < 14) add('FAQ 답 첫 문장 짧음', f.q); }
  const ss = sents([r.lead, r.summary, ...r.sections.map((x) => x.p), ...r.faq.map((f) => f.a)].join(' '));
  if (new Set(ss).size !== ss.length) add('한 페이지 안 같은 문장', `${p.kw} | ${ss.find((s, i) => ss.indexOf(s) !== i)}`);
  body.set(p.slug, new Set(ss));
}
const same = (a: Page, b: Page) => { const A = body.get(a.slug)!, B = body.get(b.slug)!; let c = 0; for (const s of A) if (B.has(s)) c++; return c / Math.min(A.size, B.size); };
let seed = 7; const rnd = (m: number) => (seed = (seed * 1103515245 + 12345) & 0x7fffffff) % m;
const pairs = (ok: (a: Page, b: Page) => boolean, k: number) => { const v: number[] = []; let guard = 0; while (v.length < k && guard++ < 2e6) { const a = pages[rnd(pages.length)], b = pages[rnd(pages.length)]; if (a !== b && body.has(a.slug) && body.has(b.slug) && ok(a, b)) v.push(same(a, b)); } return v; };
const avg = (v: number[]) => (v.length ? Math.round((v.reduce((x, y) => x + y, 0) / v.length) * 100) : 0);
const mx = (v: number[]) => Math.round(Math.max(0, ...v) * 100);
console.log('본문(절 8개, 공백 포함) 최소', Math.min(...lensSp), '평균', Math.round(lensSp.reduce((a, b) => a + b, 0) / lensSp.length), '최대', Math.max(...lensSp));
console.log('쪽', pages.length, '| 본문(절 8개, 공백 제외) 최소', Math.min(...lens), '평균', Math.round(lens.reduce((a, b) => a + b, 0) / lens.length), '최대', Math.max(...lens));
for (const [name, ok, k] of [
  ['같은 지역·다른 단어', (a: Page, b: Page) => a.place === b.place && a.word !== b.word, 20],
  ['같은 단어·다른 지역', (a: Page, b: Page) => a.word === b.word && a.place !== b.place, 20],
  ['무작위', () => true, 40],
] as [string, (a: Page, b: Page) => boolean, number][]) { const v = pairs(ok, k); console.log(`같은 문장 — ${name} ${v.length}쌍: 평균 ${avg(v)}% 최대 ${mx(v)}%`); }
if (!bad.size) console.log('미달 0');
for (const [k, v] of bad) console.log(`미달 ${k}: ${v.length}건 (종류 ${new Set(v).size})`, [...new Set(v.map((x) => x.split(' | ').pop()))].slice(0, 30));
