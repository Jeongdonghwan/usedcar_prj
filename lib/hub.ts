// 목록·지역 허브의 title·description·지역 요약 — seo-meta: 검색되는 말 + 지역, title 40자 이하(허브 36~40), description 80자 이하(허브 72~80)
import { BRAND, CONTACT, REGIONS } from './site';
import { j } from './ko';
import regions from '../data/regions.json';

interface Reg { full: string; hh: number; one: number; ndong: number; dongs: string[] }
const REG = regions as unknown as Record<string, Reg>;
const n = (x: number) => String(x).replace(/\B(?=(\d{3})+$)/g, ',');
// 후보 가운데 max 를 넘지 않는 가장 긴 것
export const fit = (cands: string[], max: number) => cands.filter((x) => x.length <= max).sort((a, b) => b.length - a.length)[0] || cands[cands.length - 1];

const W: Record<number, string[]> = { 1: ['중고차매입', '내차팔기', '중고차시세', '중고차견적'], 2: ['중고차수출', '수출차매입'] };
const T: Record<number, string[]> = {
  1: [', 무료 출장 견적과 당일 매입·당일 이전', ', 무료 출장 견적과 당일 매입', ', 무료 출장 견적·당일 매입', ', 무료 출장 견적', ' 무료 견적', ''],
  2: [' 견적 문의, 무료 출장 상담과 현장 대금 지급', ' 견적 문의, 무료 출장 견적과 현장 지급', ' 견적 문의, 무료 출장 견적 상담', ' 견적 문의, 무료 출장 견적', ' 견적 문의', ''],
};
// 시·군·시·도 목록(허브) — seo-meta: 지역 여러 곳 + 검색어로 채운다. 키워드 글('군포 중고차수출')과 같은 말로 시작하지 않게 지역 뒤에 그 안의 동(시·도는 시·군) 이름을 먼저 둔다. kids = 그 지역 안의 동·시·군 이름(많은 순)
export function hubMeta(no: number, place: string, kids?: string[]) {
  const tel = BRAND;   // 전화번호는 description 에 적지 않는다(사용자 2026-12-28)
  if (kids) {
    const ks = [...new Set(kids.filter((k) => k !== place && !k.includes('·')).map((k) => (k.startsWith(`${place} `) ? k.slice(place.length + 1) : k)))].slice(0, 8);
    const regs = (n: number) => (ks.length ? `${place} ${ks.slice(0, n).join('·')}` : `${place} 동네별`);
    const ws = (n: number) => W[no].slice(0, n).join('·');
    const ns = [5, 4, 3, 2, 1], wn = no === 1 ? [3, 2, 1] : [2, 1];
    const title = fit(ns.flatMap((n) => wn.flatMap((w) => [`${regs(n)} ${ws(w)} | ${BRAND}`, `${regs(n)} ${ws(w)}`])), 40);
    const fact = no === 1 ? ['무료 출장 견적, 현장 대금 지급, 매입한 날 명의 이전.', '무료 출장 견적, 현장 대금 지급.', '무료 출장 견적.'] : ['오래된 차·주행거리 많은 차 수출 견적, 말소 절차 진행.', '방문 수출 견적, 말소 절차 진행.', '방문 수출 견적.'];
    const description = fit([8, 7, 6, 5, 4, 3, 2, 1].flatMap((n) => fact.flatMap((f) => [`${regs(n)} ${W[no].join('·')}. ${f} ${BRAND}`, `${regs(n)} ${W[no].join('·')}. ${f}`])), 80);
    return { title, description };
  }
  const heads = no === 1 ? [`${place} ${W[1].slice(0, 3).join('·')}`, `${place} ${W[1].slice(0, 2).join('·')}`] : [`${place} ${W[2].join('·')}`];
  const title = fit(heads.flatMap((h) => T[no].flatMap((t) => [`${h}${t} | ${BRAND}`, `${h}${t}`])), 40);
  const mids = no === 1
    ? ['차가 있는 곳으로 가서 무료로 견적을 내고, 매입하면 현장에서 대금을 드리며 그날 이전까지 마칩니다.', '차가 있는 곳으로 가서 무료로 견적을 내고 매입하면 현장에서 대금을 드립니다.', '무료 출장 견적, 현장 대금 지급, 당일 이전.', '무료 출장 견적과 당일 매입.']
    : ['연식이 오래됐거나 주행거리가 많은 차도 수출 견적을 방문해서 확인하고 현장에서 대금을 드립니다.', '오래된 차·주행거리 많은 차의 수출 견적을 방문해서 확인합니다. 말소 절차까지 진행.', '수출 견적을 방문해서 확인하고 말소 절차까지 진행합니다.', '수출 견적 방문 상담.'];
  const words = W[no].join('·');
  const description = fit(mids.flatMap((m) => [`${place} ${words} 지역별 상담. ${m} ${tel}`, `${place} ${words}. ${m} ${tel}`]), 80);
  return { title, description };
}
// 허브 title·description 에 넣을 그 지역 안의 이름 — 시·군은 세대 많은 행정동(data/regions.json), 없으면 빈 목록
export const hubKids = (city: string) => (REG[city]?.dongs || []).map((d) => d.replace(/제?\d+(·\d+)*동$/, '동'));

// 지역 요약 — 숫자는 data/regions.json(행정안전부 주민등록 세대 2026년 9월)만
export function hubSummary(no: number, city: string, isSido: boolean, nCity: number): string[] {
  const what = no === 1 ? '타던 차의 매입과 시세·견적 문의' : '수출 견적 문의와 수출용 차량 매입';
  if (isSido) return [
    `${j(city, '은')} 이 사이트에서 ${what}를 받는 지역입니다. 아래에 ${city}의 시·군·구 ${nCity}곳을 나누어 두었으니 차가 있는 곳을 골라 들어가세요.`,
    no === 1 ? '어느 시·군이든 순서는 같습니다. 전화로 차량 정보를 듣고 방문 약속을 잡은 뒤, 차가 있는 곳에서 견적을 내고 동의하시면 현장에서 대금을 드립니다. 명의 이전은 매입한 날 마칩니다.'
      : '어느 시·군이든 순서는 같습니다. 차종과 연식, 주행거리를 듣고 수출 견적이 되는지 답해 드린 뒤 방문해서 차를 봅니다. 수출하는 차는 말소등록을 거치며 압류·저당이 남아 있으면 먼저 정리해야 합니다.',
  ];
  const r = REG[city];
  const a = r
    ? `${r.full}의 주민등록 세대는 ${n(r.hh)}세대, 행정동은 ${r.ndong}곳입니다(행정안전부, 2026년 9월).${r.dongs.length >= 3 ? ` 세대가 많은 동은 ${r.dongs.slice(0, 5).join(', ')} 순입니다.` : ''}`
    : `${city} 지역은 2026년 7월 행정구역 개편으로 주민등록 통계의 구 이름이 바뀌어, 세대 수는 싣지 않았습니다.`;
  return [
    `${a} 동 이름과 차가 있는 곳을 알려 주시면 그곳으로 방문합니다.`,
    no === 1 ? `${city}에서 ${what}는 방문 견적, 현장 대금 지급, 당일 명의 이전의 순서로 진행합니다. 견적만 받고 팔지 않으셔도 비용은 없습니다.`
      : `${city}에서 ${what}은 방문 견적 뒤 현장에서 대금을 드리고 말소 절차를 저희가 진행하는 순서입니다. 국내 매입 견적과 함께 받아 보고 고르셔도 됩니다.`,
  ];
}
export const boardMeta = (no: number) => hubMeta(no, REGIONS);
