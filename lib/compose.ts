// 키워드 페이지 글 — 조합기(lib/combo.ts)가 만든 글을 레이 구조
//   (분류 줄 → h1(키워드+수식어) → 설명 → 핵심 요약 + 정보 칸 4 → 번호 절 8 → FAQ 5 → 관련 링크)에 싣고 title·description 을 조립한다.
import fs from 'fs';
import { Page, writtenDate, writtenFile } from './data';
import DESC from '../data/desc.json';
import { BRAND, CONTACT, kwTitle } from './site';
import { SVC } from './svc';
import { composed } from './combo';
import { composed3 } from './combo3';

// 새 조합기(lib/combo3.ts, v 3 형식)를 쓰는 묶음: 이 차수 이상의 쪽만. 1차(이미 공개된 쪽)는 옛 조합기 그대로 — 본문·제목이 바뀌지 않게.
// 전부 새 조합기로 바꾸려면 1, 전부 옛 조합기로 되돌리려면 99.
export const COMBO3_FROM_WAVE = 2;

export { SVC, SVC_ORDER } from './svc';

// description 45~80자(§5-3): 키워드 → 같은 묶음의 다른 검색어 1~3개 → 이 쪽 사실(h1 수식어) → 상호(전화번호는 적지 않는다)
function describe(p: Page, sub: string): string {
  const skip = (x: string) => p.kw.includes(x) || p.word.includes(x) || x.includes(p.word);
  let rels = SVC[p.service].words.filter((x) => !skip(x));
  if (rels.length < 2) rels = [...rels, ...['중고차매입', '내차팔기', '중고차수출'].filter((x) => !skip(x) && !rels.includes(x))];
  const tail = BRAND;   // 전화번호는 description 에 적지 않는다(사용자 2026-12-28: 검색 결과에서 가려진다)
  // 채움 문구는 수식어(sub)에 이미 나온 낱말을 되풀이하지 않는 것으로 고른다
  const fill = ` ${[['출장', '견적', '상담'], ['방문', '차가', '곳'], ['카카오톡', '보내']].map((ks, i) => [ks, ['무료 출장 견적으로 상담합니다.', '차가 있는 곳으로 방문합니다.', '카카오톡으로 사진을 보내셔도 됩니다.'][i]] as const).find(([ks]) => !(ks as readonly string[]).some((k) => sub.includes(k) || rels.slice(0, 3).join().includes(k)))?.[1] ?? ''} `.replace(/^ +$/, ' ');
  let best = `${p.kw} — ${sub}. ${tail}`;
  for (let k = 1; k <= Math.min(3, rels.length); k++) for (const mid of [' ', fill]) {
    const d = `${p.kw} — ${rels.slice(0, k).join('·')} 문의도 받습니다. ${sub}.${mid}${tail}`;
    if (d.length <= 80 && d.length > best.length) best = d;
  }
  return best;
}

const cache = new Map<string, ReturnType<typeof build>>();
function build(p: Page) {
  const w: { v?: number; desc?: string; h1sub: string; lead: string; summary: string; sections: { h: string; p: string }[]; faq: { q: string; a: string }[] } =
    writtenDate(p) ? JSON.parse(fs.readFileSync(writtenFile(p), 'utf8')) : p.wave >= COMBO3_FROM_WAVE ? composed3(p) : composed(p);
  const svc = SVC[p.service];
  const facts: [string, string][] = [
    ['상담', svc.one],
    ['지역', p.unit === '시·도' ? `${p.sido} 전 지역` : p.unit === '동' ? `${p.sido} ${p.full}` : `${p.sido} ${p.full} 전 지역`],
    ['방법', svc.gear],
    ['문의', `전화 ${CONTACT.phone} · 카카오톡 1:1 상담 → 차종·연식·주행거리 → 방문 견적`],
  ];
  return { ...w, title: kwTitle(p.kw, w.h1sub, w.v === 3 ? ', ' : ' '), cat: `${p.sido} · ${p.unit} · ${svc.short}`, facts, svc, description: w.desc || (DESC as Record<string, string>)[p.slug] || describe(p, w.h1sub) };
}
export function ray(p: Page) {
  let r = cache.get(p.slug);
  if (!r) cache.set(p.slug, (r = build(p)));
  return r;
}
