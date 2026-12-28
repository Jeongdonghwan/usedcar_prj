// 새 조합기(v 3 형식) — 직접 쓴 글(content/pages, "v": 3)과 같은 꼴 {v, h1sub, desc, lead, summary, sections, faq} 를 낸다. 옛 조합기는 lib/combo.ts.
// 글감: lib/combo3-text.ts(파는 쪽 주제) · lib/combo3-more.ts(수출 주제, 지역 사실 틀, 묶음 문장). 점검: npx tsx scripts/check_combo3.ts
// 하는 일
//   1) 지역 사실(data/region-facts.json + data/region-facts.d/<시·군>.json)의 '내용'을 문장으로 풀어 싣는다 — 돈·전화·통계 숫자·조사 메모·이행신고 기한은 걸러 낸다.
//   2) 제목의 질문(주제)을 같은 시·군 안의 조합기 쪽끼리 겹치지 않게 배정한다(모자라면 덜 쓴 주제를 다른 글귀로).
//   3) 문장마다 [가|나] 자리와 '~고' 이어 붙이기를 쪽마다 다르게 골라(쓴 횟수 순번) 같은 문장이 되풀이되는 것을 줄인다.
//   4) 쪽마다 말투 하나(합니다체/해요체 — 주소 해시). 글감은 합니다체이고 해요체는 끝맺음만 바꾼다.
import fs from 'fs';
import path from 'path';
import { ALL_PAGES, type Page } from './data';
import { j } from './ko';
import regions from '../data/regions.json';
import baseFacts from '../data/region-facts.json';
import { TOPICS, altsOf, type Topic } from './combo3-text';
import './combo3-t1'; import './combo3-t2'; import './combo3-t3'; import './combo3-t4'; import './combo3-tx';
import { KIND, POOL, DQ } from './combo3-more';

type HP = { h: string; p: string };
export interface Combo3 { v: 3; h1sub: string; desc: string; lead: string; summary: string; sections: HP[]; faq: { q: string; a: string }[]; _?: { angle: string; dong?: boolean; facts: number; tone: string } }
interface Reg { full: string; dongs: string[] }
const REG = regions as unknown as Record<string, Reg>;
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; };
const nsp = (t: string) => t.replace(/\s/g, '').length;

// ── 한글 끝맺음 바꾸기: 합니다체 → 해요체('yo') · '~고'('go'), 메모투(한다체·명사 끝) → 합니다체(polite)
const dec = (ch: string) => { const c = ch.charCodeAt(0) - 0xac00; return !(c >= 0 && c <= 11171) ? null : [Math.floor(c / 588), Math.floor((c % 588) / 28), c % 28]; };
const enc = (a: number, b: number, c: number) => String.fromCharCode(0xac00 + a * 588 + b * 28 + c);
const batchim = (s: string) => { const m = s.replace(/[)\]'’\s]+$/, '').slice(-1); const d = dec(m); return d ? d[2] !== 0 : /[0136780lmnrLMNR]/.test(m); };
const B_IRR = '쉽렵깝겁볍롭럽덥춥맙', D_IRR: Record<string, string> = { 듣: '들', 묻: '물', 걷: '걸', 싣: '실' }, S_IRR: Record<string, string> = { 낫: '나아', 짓: '지어', 잇: '이어', 붓: '부어' };
const L_DROP: Record<string, string> = { 압: '알', 듭: '들', 엽: '열', 늡: '늘', 풉: '풀', 팝: '팔', 멉: '멀', 뭅: '물' };   // 압니다 → 알아요·알고
const I_VERB = /^(보|쓰|줄|붙|높|들|기울|깎|섞|쌓|놓|모|움직|끓|녹|먹|속|죽|놀|덧붙|줄어들)입니다$/;                    // '보입니다'는 '~이다'가 아니라 동사
const RU_REG = /(따|치|들|다다|우러)릅니다$/;
function endForm(w: string, mode: 'yo' | 'go', before = ''): string {   // w = '…니다' 로 끝나는 어절
  const yo = mode === 'yo';
  if (w.endsWith('습니다')) {
    const stem = w.slice(0, -3), last = stem.slice(-1), d = dec(last);
    if (!yo || !d) return stem + (yo ? '어요' : '고');
    if (B_IRR.includes(last)) return stem.slice(0, -1) + enc(d[0], d[1], 0) + '워요';
    if (D_IRR[last]) return stem.slice(0, -1) + D_IRR[last] + '어요';
    if (S_IRR[last]) return stem.slice(0, -1) + S_IRR[last] + '요';
    if (last === '렇') return stem.slice(0, -1) + '래요';
    return stem + (d[2] !== 20 && [0, 2, 8].includes(d[1]) ? '아요' : '어요');
  }
  const S = w.slice(-3, -2), pre = w.slice(0, -3), d = dec(S);
  if (!d || d[2] !== 17) return w;
  if (w.endsWith('아닙니다')) return w.slice(0, -4) + (yo ? '아니에요' : '아니고');
  if (S === '입' && !I_VERB.test(w)) return pre + (yo ? (batchim(before + pre) ? '이에요' : '예요') : '이고');
  if (L_DROP[S]) { const st = L_DROP[S]; return pre + st + (yo ? (S === '압' || S === '팝' ? '아요' : '어요') : '고'); }
  const [a, b] = d, base = enc(a, b, 0);
  if (!yo) return pre + base + '고';
  if (S === '합') return pre + '해요';
  if (base === '시') return pre + '세요';
  if (b === 18) {
    const pd = pre ? dec(pre.slice(-1)) : null;
    if (base === '르' && pd && pd[2] === 0 && !RU_REG.test(w)) return pre.slice(0, -1) + enc(pd[0], pd[1], 8) + ([0, 8].includes(pd[1]) ? '라요' : '러요');
    return pre + enc(a, pd && [0, 8].includes(pd[1]) ? 0 : 4, 0) + '요';
  }
  const map: Record<number, number> = { 8: 9, 13: 14, 20: 6, 11: 10 };
  if (map[b] !== undefined) return pre + enc(a, map[b], 0) + '요';
  return pre + base + ([0, 1, 4, 5, 6, 9, 14].includes(b) ? '요' : '어요');
}
const NIDA = /([가-힣]+니다)(?=[.(\n]|$)/g;
export const toYo = (t: string) => t.replace(NIDA, (w, _g, off: number) => endForm(w, 'yo', t.slice(Math.max(0, off - 6), off)));
function polite(s: string): string {
  const m = s.match(/^([\s\S]*?)(\s*\([^()]*\))?$/)!; let body = m[1].trim(); const par = m[2] || '';
  const w = body.slice(-2, -1), d = w ? dec(w) : null;
  if (body.endsWith('니다') && dec(body.slice(-3, -2) || ' ')?.[2] === 17) return body + par;   // '아니다'는 '~ㅂ니다'가 아니다
  if (/(가능|필요)$/.test(body)) return body + '합니다' + par;
  if (/음$/.test(body) && batchim(body.slice(0, -1))) return body.slice(0, -1) + '습니다' + par;
  if (/[함됨임]$/.test(body) && !/포함$/.test(body)) { const x = dec(body.slice(-1))!; return body.slice(0, -1) + enc(x[0], x[1], 17) + '니다' + par; }
  if (body.endsWith('다') && d) {
    const stem = body.slice(0, -1);
    if (w === '는' && batchim(stem.slice(0, -1))) return stem.slice(0, -1) + '습니다' + par;
    if (d[2] === 0 && !'이하되니르크내보주가오나지치리키히기서쓰두'.includes(w)) return stem + '입니다' + par;   // '사업소다' = 사업소 + 이다
    if (d[2] === 4 || d[2] === 0) return stem.slice(0, -1) + enc(d[0], d[1], 17) + '니다' + par;
    return stem + '습니다' + par;
  }
  // 명사로 끝난 메모: '위임장 추가' → '위임장이 추가됩니다', '신분증 지참' → '신분증을 지참합니다', '1층에 차량등록과' → '1층에 차량등록과가 있습니다'
  const NOUN = /(신분증|등록증|위임장|증명서|확인서|신청서|계약서|사본|등본|초본|번호판|봉인|도장|인감|공문|서류|필증|영수증|증명원|승낙서|정본|협의서)$/;
  if (body.endsWith(')다')) return body.slice(0, -1) + '입니다' + par;
  let m2 = body.match(/^(.*?)(\S+) (지참|제출|첨부|반납|준비)$/);
  if (m2) return `${m2[1]}${NOUN.test(m2[2]) ? j(m2[2], '을') : m2[2]} ${m2[3]}합니다${par}`;
  m2 = body.match(/^(.*?)(\S+) (추가|교부|발급|접수|통보|적용|처리|종료|마감|운영|진행|제외|포함|시행|제한)$/);
  if (m2) return /[을를] (\S+ )?\S+$/.test(body) ? `${body}합니다${par}` : `${m2[1]}${NOUN.test(m2[2]) ? j(m2[2], '이') : m2[2]} ${m2[3]}됩니다${par}`;
  if (/ (신청|안내|권장|확인|방문|불가|가능|필요|대체|생략|출범|날인|작성|기재)$/.test(body) && !/, [^,]*(신청|발급)[^,]*, /.test(body)) return body + '합니다' + par;
  if (/ 비치$/.test(body)) return body + '되어 있습니다' + par;
  if (NOUN.test(body) && !/(서류|구비|기본|공통|준비물)[은는] /.test(body) && !/[가-힣]+(은|는) [^,]*$/.test(body.replace(/^[^ ]+[은는] /, ''))) return `${j(body, '이')} 필요합니다${par}`;   // '대리인은 위임장, 신분증 사본' → '…사본이 필요합니다'
  if (/(층|옆|앞|안|내|쪽)에 [^,]{2,40}[가-힣)]$/.test(body) && !/[은는이가] [^ ]+$/.test(body.split(/에 /).pop()!)) return `${j(body, '이')} 있습니다${par}`;
  if (!/(?<!또)[은는] |[이가] [^ ]+$/.test(body)) {   // 주어 없는 토막: '사업소 주소 ○○로 1' 은 '주소는'으로 잇고, 그 밖('인터넷 또는 등기우편')은 싣지 않는다
    const t = body.replace(/^([^,]{0,40}?(주소|운영시간|이용시간|영업일|업무시간|마감일|신청기한|접수|신청))\s+(?!마감|공고|기준)(?=\S)/, (_x, l) => `${j(l, '은')} `);
    if (t === body) return '';
    body = t;
  }   // 주어 없는 토막('인터넷 또는 등기우편')은 싣지 않는다
  if (/^(주소|위치)[은는] '[^']*'$/.test(body)) body = body.replace(/'/g, '');
  else if (body.endsWith("'")) return body + par + (batchim(body.replace(/['()]+$/, '')) ? '이라고' : '라고') + ' 적혀 있습니다';   // 따온 글귀로 끝난 메모
  return body + par + '입니다';
}

// ── 지역 사실 읽기
export interface Fact { kinds: string[]; title: string; org: string; date: string; sents: string[]; addr?: string }
const MONEY = /\d[\d,.]*\s*(백만|천만|억|만|천)?\s*원|\d\s*%|\d\s*대(?![가-힣])|수수료|과태료|범칙금|증지|인지대|면허세|상한|금액|\d{1,3}(,\d{3})+/;
const MEMO = /확인 필요|확인되지 않|확인하지 못|확인 못|쪽에 없|쪽에는 없|열지 못|검색 요약|글에|보관본|저작권|표기 없|미표시|수정일 표시|달라 |와 다름|과 다름|보았고|이 쪽은|자료마다|상세 없|참조|찾지 못|나오지 않|보이지 않|알 수 없|불명|추정|로 보인다|듯하다|본문은|원문|쪽에 .{0,24}없|최종 ?수정|[은는] 없고|따로 없|표에 .{0,12}없|합계이고|구분은 없|PDF|판독|문답|소식지|보도자료|못 찾|못 열|열었으나|내용이 없|일수 없음|정보 없음|표기$|표기\)|라는 문구|요건$|(문구|문장|안내|언급|목록)[은는]? 없|항목이 없|비어 있|적혀 있지 않|명시돼 있지|표시돼 있지|밝히지 않|보라고|열어 보지|쓰지 않습니다|하단|주가 붙어|^즉 |지도 설명|조직도|범례|부서 표기|누리집 주소|소속 장소|QR|FAQ|특이 문구|접수 없| — | > |\.html|\d{4}월|없(습니다|음|다)$|쪽 주소|쪽 제목|오시는 ?길 쪽|담당부서를|→|메뉴담당|같은 구 안|이해관계|다\.'|^이전 기준|^문의|찾아오시는 길에|공식 쪽에|^새소식|\)[은는] \S+[구시군]다$/;
const TRANSIT = /호선|버스|정류|도보|하차|출구|역[·,입 ]|IC|나들목|주차장/;   // 오시는 길은 싣지 않는다
const PHONE = /\d{2,4}-\d{3,4}|전화|☎|팩스|FAX/i;
const TERM = /(\d+\s*(개월|년|일)\s*(이내|내|안)).*(수출|이행)|(수출|이행).*(\d+\s*(개월|년|일)\s*(이내|내|안))/;
const BANX = /현금|최고|(?<![사참])고가|비싸게|최저|1위|전문가|완벽|24시|베테랑|후기|보증(?!금)|환불|승인(률| 가능|됩니다|해)|금리|무조건|전액|\d[\d,]*\s*(원|만원|만 원|%|건|대|년 경력|분 ?안|시간 ?안)|\d[\d,]*\s*(개 ?단지|세대)|당일|저신용|신용회복|파산|할부 ?구입|["“”?]/;
const bad = (s: string) => MONEY.test(s) || MEMO.test(s) || PHONE.test(s) || TERM.test(s) || BANX.test(s) || TRANSIT.test(s);
const KINDS: [string, RegExp][] = [['조기폐차', /조기폐차/], ['원부', /원부|발급기|무인/], ['항만', /항만|물동량|부두|당진항|인천항|평택항/], ['창구', /창구|사업소|사무소|위치|가는 길|오시는/], ['수출말소', /수출|말소/], ['이전', /이전등록|이전/], ['창구', /등록과|담당|부서|민원실|출장소|분소|청사|버스|마감/]];
const ORGADDR = /^([^,]{2,30}?(?:청|사업소|센터|민원실|과|팀)(?:\([^()]*\))?),?\s+(?=(?:경기도|충청남도|충청북도|인천광역시|\S+[시군구])\s)/;
const LABEL = /^(공고일|공고|말소 기한|이전 기한|기한|담당부서|(?:구청|군청|시청|사업소|청사) 주소|(?:민원실 )?이용시간|(?:매도인|매수인|양도인|양수인) (?:서류|구비)|주소|대상|신청|접수처|담당|담당 부서|부서 위치|처리 관청|구비서류|오시는길|대중교통|자가용|운영시간|위치|접수(?= ?\d)|신청기간|접수기간|기간)\s+(?![은는이가])/;
function cleanItem(it: Record<string, string>): Fact | null {
  const stripPar = (t: string) => t.replace(/\s*\(([^()]*)\)/g, (x, inner) => (bad(inner) || /^우\)?$|^\d{5}$|내선/.test(inner) ? '' : x));
  let t = String(it['내용'] || '').replace(/["“”]/g, '').replace(/\(우\)\s*\d{5}|\(\d{5}\)|우\)\s*\d{5}/g, '').replace(/(^|[\s:])\d{5}\s+(?=경기|충청|충남|충북|인천)/g, '$1').replace(/제?\d{4}-\d+호/g, '').replace(/\[\d{5}\]/g, '').replace(/\[/g, '(').replace(/\]/g, ')')
    .replace(/(\d{4})\.\s(\d{1,2})\.\s(\d{1,2})\.?/g, '$1년 $2월 $3일').replace(/(\d{1,2})\.\s(\d{1,2})\.(?=[\s(~])/g, '$1월 $2일').replace(/\s+/g, ' ');
  const out: string[] = [];
  for (let s of t.split(/(?<=[가-힣)\]'’0-9]\.)\s+/)) {
    s = s.replace(/(\S)하고 (?:연락처|전화)\s*☎?.*$/, '$1한다');   // '…을 담당하고 연락처 ☎ …' 는 전화 꼬리만 뗀다
    s = stripPar(s.trim().replace(/\.$/, '')).trim().replace(/^'([^']*)'$/, '$1').replace(/\.$/, '').replace(/,?\s*우편번호 \d{5}|\(우 \d{5}\)\s*/g, '');
    if ((s.match(/\(/g) || []).length !== (s.match(/\)/g) || []).length || (s.match(/'/g) || []).length % 2 || /, \d{4}$|^\(/.test(s)) continue;   // 잘린 문장·내선 번호 토막
    if (!s) continue;
    if (bad(s)) {   // 명사로 끝나는 나열 문장은 걸리는 토막만 뺀다. 서술 문장은 통째로 뺀다
      if (/다$/.test(s)) continue;
      const parts = s.split(/,\s+(?![^()]*\))/); const keep = parts.filter((x) => !bad(x));
      if (!keep.length || bad(parts[0])) continue;
      s = keep.join(', ');
    }
    s = s.replace(/^(\S+?)안내 쪽:\s*담당\s+/, '$1 담당은 ');   // '자동차등록안내 쪽: 담당 차량등록팀' → '자동차등록 담당은 차량등록팀'
    { const r = s.replace(/^\S+안내 쪽:\s*/, ''); if (r !== s && ORGADDR.test(r)) s = r; }
    s = s.replace(ORGADDR, '$1 주소는 ').replace(/(\S*안내) 쪽(?=[:은에의도 ])/g, '$1');   // '진천군청 충청북도 …' → '진천군청 주소는 충청북도 …', '상시 안내 쪽:' → '상시 안내:'
    s = s.replace(/^공통:\s*/, '공통 서류: ').replace(/^([^,:()]{1,20}):\s+/, (x: string, l: string, _o: number, str: string) => (/^[^,]{1,14}[은는] /.test(str.slice(x.length)) ? '' : `${j(l, '은')} `)).replace(LABEL, (x: string, l: string, _o: number, str: string) => (/^[^,]{1,14}[은는] /.test(str.slice(x.length)) ? '' : `${j(l, '은')} `));   // '처리 관청 수출 말소는 …' 처럼 뒤에 주제어가 또 오면 앞 꼬리표를 뗀다
    s = s.replace(/^(접수|신청)[은는] (\S+)[은는] /, '$2 $1는 ').replace(/(등록|말소|상식|폐차) 쪽(의)? /g, '$1 안내$2 ');
    s = s.replace(/^(\S+ 쪽)은 (?=[^,]{1,25}[은는] )/, '$1에는 ');
    s = polite(s.replace(/(^| )쪽(은|에는|에|의|도) /g, (_x, a, b) => `${a}안내${b === '은' ? '는' : b} `));
    if ((s.match(/\(/g) || []).length !== (s.match(/\)/g) || []).length || (s.match(/'/g) || []).length % 2) continue;
    if (s.length < 14 || s.length > 170 || bad(s) || /^(또|다만|단,|그|이 |해당)/.test(s) || out.includes(s)) continue;
    out.push(s + '.');
  }
  if (!out.length) return null;
  const rawTitle = String(it['항목'] || '');
  const title = rawTitle.replace(/\s*\([^()]*\)/g, '').replace(/ 쪽$/, '').replace(/^.* 쪽의 /, '').replace(/ (문구|안내)$/, '').replace(/(등록|말소) 쪽 /, '$1 ').split('·').filter((x) => !bad(x) && !/전화|수수료|과태료|범칙금/.test(x)).join('·').trim();
  const kinds = [...new Set(KINDS.filter(([, re]) => re.test(rawTitle)).map(([k]) => k))];
  const org = String(it['출처 기관'] || '').replace(/\s*\([^()]*\)/g, '').split(/[,/·]/)[0].trim();
  if (!title || !org || bad(title) || bad(org) || !kinds.length) return null;   // 종류를 못 정한 항목(행정구역 개편·서식 목록 따위)은 차 파는 글과 멀어 싣지 않는다
  const am = out.slice(0, 2).join(' ').match(/[가-힣]+\d*(?:로|길)\s?\d+(?:번길\s?\d+)?(?:-\d+)?/);
  const dm = String(it['확인일'] || '').match(/(\d{4})-(\d{2})-(\d{2})/);
  return { kinds: kinds.length ? kinds : ['기타'], title, org, date: dm ? `${dm[1]}년 ${+dm[2]}월 ${+dm[3]}일` : '2026년 12월', sents: out, addr: am?.[0] };
}
export const FACTS: Record<string, Fact[]> = {};
{
  const raw: Record<string, Record<string, string>[]> = {};
  for (const [k, v] of Object.entries(baseFacts as unknown as Record<string, unknown>)) if (!k.startsWith('_') && Array.isArray(v)) raw[k] = v as Record<string, string>[];
  const dir = path.join(process.cwd(), 'data', 'region-facts.d');
  if (fs.existsSync(dir)) for (const f of fs.readdirSync(dir)) if (f.endsWith('.json')) {
    try { const x = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); if (Array.isArray(x['항목']) && x['항목'].length) raw[f.normalize('NFC').replace(/\.json$/, '')] = x['항목']; } catch { /* 깨진 파일은 없는 것으로 */ }
  }
  for (const [k, v] of Object.entries(raw)) { const a = v.map(cleanItem).filter((x): x is Fact => !!x); if (a.length) FACTS[k] = a; }
}

// ── 동 사실(data/dong-facts.json): 이름이 맞은 행정복지센터와 그 동·리 주소의 무인민원발급기만(scripts/job3.py dong() 과 같은 기준). 전화·운영시간은 쓰지 않는다.
interface DongF { cn?: string; ca?: string; ms: { mp: string; ma: string; my: string; w: boolean }[] }
const DONG: Record<string, DongF> = {};
{
  const fp = path.join(process.cwd(), 'data', 'dong-facts.json');
  const ok = (t: string) => !BANX.test(t) && !PHONE.test(t) && !MONEY.test(t);
  const ad = (a: string) => String(a || '').replace(/\[[^\]]*\]/g, '').replace(/^(경기도|충청남도|충청북도|인천광역시)\s+/, '').replace(/\s+/g, ' ').trim();
  type R = Record<string, string>;
  if (fs.existsSync(fp)) for (const [k, d] of Object.entries(JSON.parse(fs.readFileSync(fp, 'utf8')) as Record<string, { 행정복지센터?: R[]; 발급기?: R[] }>)) {
    const c = (d.행정복지센터 || []).find((x) => (x['근거'] || '').includes('이름') && x['이름'] && x['주소'] && ok(x['이름'] + ad(x['주소'])));
    const ms = (d.발급기 || []).filter((x) => /^그 (동|리) 주소$/.test(x['범위'] || '') && /^\d{4}/.test(x['자료 기준일'] || '') && x['설치장소'] && ok(x['설치장소'] + ad(x['주소'])))
      .filter((x, i, a) => a.findIndex((y) => ad(y['주소']) === ad(x['주소'])) === i)   // 같은 주소가 두 줄이면 한 번만
      .slice(0, 2).map((x) => ({ mp: x['설치장소'].replace(/^(경기도|충청남도|충청북도|인천광역시)\s+(\S+[시군구]\s+)?(?=\S)/, ''), ma: ad(x['주소']), my: x['자료 기준일'].slice(0, 4), w: !(x['발급 서류 메모'] || '없음').includes('없음') }));
    if (c || ms.length) DONG[k] = { cn: c?.['이름'], ca: c ? ad(c['주소']) : undefined, ms };
  }
}
export const hasDong = (p: Page) => p.unit === '동' && !!DONG[p.place];

// ── 쪽 만들기
// 지역 사실 항목이 제목(글의 중심)이 될 수 있는 낱말 — 낱말 뜻과 맞는 것만
const FACT_WORDS: Record<string, string> = {
  창구: '중고차매매 중고차매입 중고차판매 내차팔기 중고차팔기 중고차수출 수출차매입', 이전: '중고차매매 중고차매입 중고차판매 내차팔기',
  원부: '중고차매매 중고차매입 내차팔기 중고차견적', 조기폐차: '중고차매입 내차팔기 중고차팔기 차량매입 중고차수출 수출차매입', 수출말소: '중고차수출 수출차매입', 항만: '중고차수출',
};
// 뜻이 겹쳐 한 쪽에 같이 실으면 같은 말이 되풀이되는 주제 묶음(절·맨 아래 질문 모두). visitQ = 맨 아래 방문 질문
const EXCL: string[][] = [['asis', 'wash', 'interior'], ['after', 'only'], ['after', 'valid'], ['wonbu', 'chenap'], ['wonbu', 'halbu'], ['ins', 'done'], ['docs', 'ingam'], ['pay', 'order'], ['fine', 'tax'], ['accident', 'exterior'], ['place', 'visitQ'], ['xcompare', 'xdiff'], ['xdocs', 'xlien']];
const G: Record<string, string> = { 매입: 'B', 수출: 'X', '시세·견적': 'S', 매매: 'T' };
interface Ctx { n: (key: string, V: number) => number; cityUse: Map<string, number>; qUsed: Set<string>; desc: Set<string> }
const WDIR = path.join(process.cwd(), 'content', 'pages');
const WFILES = new Set(fs.existsSync(WDIR) ? fs.readdirSync(WDIR).map((f) => f.normalize('NFC').replace(/\.json$/, '')) : []);
export const hasFile = (p: Page) => WFILES.has(p.slug);   // 직접 쓴 글 파일이 있는 쪽(공개일이 잡히면 그 글이 나간다)
// 어디서나 바꿔 써도 뜻이 같은 말 — 글감의 대괄호 밖 글자에 자동으로 [가|나] 자리를 만든다(변형이 곱으로 는다)
const SYN: [RegExp, string[]][] = [
  [/알려 주시면/, ['알려 주시면', '말씀해 주시면']],
  [/(?<![과와] )함께 (?=[가-힣])/, ['함께 ', '같이 ']],
  [/(?<!가장 )먼저 (?=[가-힣])/, ['먼저 ', '우선 ']],
  [/(?<=[이가] )필요합니다(?=\.)/, ['필요합니다', '있어야 합니다']],
  [/(?<=[으시]면 |[해러] )됩니다(?=\.)/, ['됩니다', '충분합니다']],
  [/(?<=[가-힣]도 )됩니다(?=\.)/, ['됩니다', '괜찮습니다']],
  [/(?<=[가-힣]야 )합니다(?=\.)/, ['합니다', '됩니다']],
  [/ 있으면 /, [' 있으면 ', ' 있다면 ']],
  [/ 없으면 /, [' 없으면 ', ' 없다면 ']],
  [/편이 좋습니다(?=\.)/, ['편이 좋습니다', '쪽이 좋습니다']],
  [/어렵습니다(?=\.)/, ['어렵습니다', '쉽지 않습니다']],
  [/자동차365나 정부24/, ['자동차365나 정부24', '정부24나 자동차365']],
  [/자동차365와 정부24/, ['자동차365와 정부24', '정부24와 자동차365']],
  [/인감증명서나 본인서명사실확인서/, ['인감증명서나 본인서명사실확인서', '본인서명사실확인서나 인감증명서']],
  [/압류와 저당(?=[ ,])/, ['압류와 저당', '저당과 압류']],
  [/압류나 저당(?=[ ,])/, ['압류나 저당', '저당이나 압류']],
  [/(?<![가-힣])차종과 연식(?=[을, ])/, ['차종과 연식', '연식과 차종']],
  [/(?<=[한은인긴른난본진쓴신준든낸]) 뒤에(?=[ 는])/, [' 뒤에', ' 다음에']],
  [/(?<![가-힣])전화로 (?=[가-힣])/, ['전화로 ', '통화로 ']],
  [/(?<![가-힣])차가 있는 곳/, ['차가 있는 곳', '차가 서 있는 곳', '차를 세워 둔 곳']],
  [/(?<![가-힣자])등록원부(?=[를에의는 ])/, ['등록원부', '자동차등록원부']],
  [/(?<![가-힣])이전등록(?=[은이을 ])/, ['이전등록', '명의 이전']],
  [/(?<=[가-힣] )미리 (?=[가-힣])/, ['미리 ', '사전에 ']],
  [/말씀드립니다(?=\.)/, ['말씀드립니다', '알려 드립니다']],
  [/안내합니다(?=\.)/, ['안내합니다', '안내해 드립니다']],
  [/달라집니다(?=\.)/, ['달라집니다', '바뀝니다']],
  [/(?<=[을를] )확인합니다(?=\.)/, ['확인합니다', '살펴봅니다']],
  [/(?<=[가-힣] )모두 (?=[가-힣])/, ['모두 ', '전부 ']],
  [/(?<![가-힣])차주(?=[께의 ])/, ['차주', '차 주인']],
  [/(?<=[가-힣] )바로 (?=[드알말확가])/, ['바로 ', '곧바로 ']],
];
type Alt = { parts: string[]; opts: string[][]; V: number };
const PARSED = new Map<string, { alts: Alt[]; V: number }>();
function parse(tpl: string) {
  let hit = PARSED.get(tpl);
  if (!hit) {
    const alts = tpl.split(/\s*\|\|\s*/).map((a) => {
      // 대괄호 밖 토막에만 SYN 을 건다
      const withSyn = a.split(/(\[[^\[\]]*\])/g).map((x, i) => { if (i % 2) return x; for (const [re, o] of SYN) x = x.replace(re, `[${o.join('|')}]`); return x; }).join('');
      const parts = withSyn.split(/\[([^\[\]]*\|[^\[\]]*)\]/g);
      const opts = parts.filter((_, i) => i % 2).map((x) => x.split('|'));
      return { parts, opts, V: opts.reduce((n, o) => n * o.length, 1) };
    });
    PARSED.set(tpl, (hit = { alts, V: alts.reduce((n, x) => n + x.V, 0) }));
  }
  return hit;
}
export const STAT = new Map<string, { V: number; n: number }>();   // 문장 자리별 변형 수·쓰임(점검용)
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const stride = (V: number) => { let s = Math.max(1, Math.round(V * 0.618)); while (gcd(s, V) !== 1) s--; return s; };

function compose(p: Page, ctx: Ctx): Combo3 {
  const H = (salt: string) => hash(`combo3::${p.slug}::${salt}`);
  const g = G[p.service], low = p.word === '저신용중고차';
  const yo = H('tone') % 2 === 1;
  const reg = REG[p.place] || REG[p.city];
  const ct = p.unit === '시·도' ? p.sido : (reg?.full?.split(' ')[0] || p.city);
  const isDong = p.unit === '동';
  // 이전·수출말소가 섞인 항목은 이 쪽 낱말에 맞는 문장만 남긴다(맞는 것이 없으면 그대로)
  const mine = (ss: string[]) => { const m = ss.filter((x) => /수출|말소/.test(x) === (g === 'X')); return m.length ? m : ss; };
  const facts = (FACTS[p.city] || []).map((f) => (g !== 'X' || (f.kinds.includes('수출말소') && f.kinds.includes('이전')) ? { ...f, sents: mine(f.sents) } : f)).filter((f) => (g === 'X' ? !(f.kinds[0] === '이전' && f.kinds.length === 1) : !f.kinds.every((k) => k === '수출말소' || k === '항만') && !/수출/.test(f.title)));
  const kindOf = (f: Fact) => (f.kinds.includes('이전') && f.kinds.includes('수출말소') && f.kinds[0] !== '창구' ? (g === 'X' ? '수출말소' : '이전') : f.kinds[0]);
  if (g === 'X') for (let i = facts.length - 1; i >= 0; i--) if (kindOf(facts[i]) === '수출말소' && !facts[i].sents.some((x) => /수출/.test(x))) facts.splice(i, 1);   // 폐차 말소 안내(수출 문장 없음)를 '수출말소 서류' 절로 쓰지 않는다
  const ds = (reg?.dongs || []).filter((x) => x !== p.label).slice(H('ds') % 3, (H('ds') % 3) + 2).join(', ');
  let cur: Fact | undefined;
  const dv: Record<string, string | undefined> = {};
  const vars = (k: string) => ({ kw: p.kw, pl: p.label, ct, org: cur?.org, it: cur?.title, date: cur?.date, addr: cur?.addr, ds, ...dv } as Record<string, string | undefined>)[k] ?? '';
  const fill = (t: string) => t.replace(/\{(kw|pl|ct|org|it|date|addr|ds|cn|ca|mp|ma|my)(은|이|을|과|으로)?\}/g, (_, k, jo) => (jo ? j(vars(k), jo) : vars(k)));
  const seen = new Set<string>();
  // 문장 자리 고르기 — ' || ' 로 나뉜 통문장 벌과 [가|나] 자리를 틀마다 '쓴 횟수' 순번으로 돌려 가며 고른다(같은 시·군 쪽은 순번이 이어져 서로 다른 글귀가 된다)
  const slot = (key: string, tpl: string): string => {
    const A = parse(tpl);
    const st = STAT.get(key) || STAT.set(key, { V: A.V, n: 0 }).get(key)!; st.n++;
    let s = '';
    for (let t = 0; t < 6; t++) {
      let idx = ctx.n(key, A.V);
      const a = A.alts.find((x) => (idx < x.V ? true : ((idx -= x.V), false)))!;
      let k = 0;
      s = fill(a.parts.map((x, i) => { if (!(i % 2)) return x; const o = a.opts[k++]; const r = o[idx % o.length]; idx = Math.floor(idx / o.length); return r; }).join(''));
      if (!seen.has(s)) break;
    }
    seen.add(s);
    return s;
  };
  // 문단: 문장 자리마다 하나씩 고른다. 서로 다른 내용의 두 문장을 '~고/~며'로 잇던 것은 어색해서 뺐다(글감의 '+' 표시는 무시한다)
  const para = (id: string, ss: string[]): string => {
    let out: string[] = [];
    for (let t = 0; t < 5; t++) {   // 한 문단에 같은 끝맺음이 세 번 나오면 다시 고른다
      out = ss.map((x, i) => slot(`${id}#${i}`, x.replace(/\+$/, '')));
      const c = new Map<string, number>(); for (const q of out) { const k = q.replace(/\.$/, '').split(' ').pop()!; c.set(k, (c.get(k) || 0) + 1); }
      if (Math.max(...c.values()) < 3) break;
    }
    return out.join(' ');
  };
  const least = <T,>(arr: T[], key: (x: T) => string, salt: string): T[] => {   // 이 시·군에서 덜 쓴 것부터, 같으면 쪽 해시 순
    return arr.map((x) => ({ x, u: ctx.cityUse.get(key(x)) || 0, h: H(salt + key(x)) })).sort((a, b) => a.u - b.u || a.h - b.h).map((o) => o.x);
  };
  const use = (k: string) => ctx.cityUse.set(k, (ctx.cityUse.get(k) || 0) + 1);

  // 1) 제목의 질문(= 글의 중심) 정하기
  const maxSub = 38 - p.kw.length;
  const topics = TOPICS.filter((t) => (t.w ? t.w.includes(p.word) : t.g.includes(g)) && (!low || 'low1 low2 tscope done due docs wonbu halbu ins clean office family joint'.includes(t.id)));
  // 지역 사실이 제목 중심일 때 '답'으로 쓸 문장: 창구는 주소가 든 문장, 그 밖에는 종류별 식(KIND.ans)에 맞는 짧은 문장
  const ansOf = (f: Fact) => f.sents.find((x) => (kindOf(f) === '창구' ? !!f.addr && x.includes(f.addr) : KIND[kindOf(f)].ans.test(x)) && x.length >= 18 && x.length <= 60 && x.split(',').length < 3);
  // 지역 사실이 제목 중심일 때의 질문·답 — 그 사실 문장에 실제로 있는 말로만 답한다(창구는 주소). 뽑을 답이 없으면 그 사실은 제목 중심이 되지 않는다
  const FQ: Record<string, [RegExp, string, string, string][]> = {
    원부: [[/자동차365|car365/, '원부는 어디서 떼나', '자동차365에서도 뗀다', '자동차등록원부는 [자동차365에서도|인터넷 자동차365로도] 뗄 수 있어 [창구에 꼭 가지 않아도 됩니다|창구를 찾지 않아도 됩니다].'], [/정부24/, '원부는 온라인으로 되나', '정부24에서 뗀다', '자동차등록원부는 정부24에서 [온라인으로|인터넷으로] [뗄 수 있습니다|발급받을 수 있습니다].'], [/무인(민원)?발급기|무인발급기/, '원부는 발급기로도 되나', '무인발급기에서 나온다', '무인민원발급기로도 자동차등록원부를 [뗄 수 있습니다|발급받을 수 있습니다].'], [/온라인|인터넷/, '원부는 온라인으로 되나', '온라인으로 뗀다', '자동차등록원부는 [온라인으로도|인터넷으로도] [뗄 수 있습니다|발급받을 수 있습니다].'], [/읍·면·동|동사무소|주민센터/, '원부는 어디서 떼나', '읍·면·동에서도 뗀다', '자동차등록원부는 [읍·면·동 사무소에서도|읍·면·동사무소에서도] [뗄 수 있습니다|발급받을 수 있습니다].'], [/민원실/, '원부 발급 창구는', '민원실에서 뗀다', '자동차등록원부를 민원실 창구에서 [뗄 수 있습니다|발급받습니다].'], [/신분증/, '원부 뗄 때 뭘 챙기나', '신분증을 챙긴다', '자동차등록원부를 뗄 때는 신분증을 [챙겨 가시면 됩니다|가져가시면 됩니다].']],
    이전: [[/15일/, '이전등록 기한은', '매수 뒤 15일 안이다', '매매로 넘긴 차의 이전등록은 [매수한 날부터|잔금을 치른 날부터] 15일 안에 [신청해야 합니다|해야 합니다].'], [/양수인 관할|매수인 관할/, '이전은 어디에 내나', '사는 쪽 관할에 낸다', '이전등록은 [사는 쪽|양수인] 관할 차량등록사업소에서 [합니다|하게 됩니다].'], [/양도증명서/, '이전 서류엔 뭐가 드나', '양도증명서가 든다', '이전등록 서류에는 [자동차양도증명서가|양도증명서가] [들어갑니다|함께 들어갑니다].'], [/(압류|저당)[^.]*제한/, '압류 차도 이전되나', '이전이 제한된다', '압류나 저당이 등록된 차는 [이전등록이 제한된다고|명의 이전이 제한된다고] {org이} [밝히고 있습니다|알리고 있습니다].'], [/위임장/, '대신 가면 뭐가 드나', '위임장이 든다', '본인이 직접 가지 못하면 [위임장과 신분증을 갖춰|위임장을 준비해] [대신 신청합니다|대리로 신청합니다].'], [/책임보험|의무보험/, '보험 증명도 드나', '책임보험 증명이 든다', '이전등록에는 [사는 쪽 명의의 책임보험 증명이|양수인 명의 책임보험 증명이] [들어갑니다|필요합니다].'], [/인감증명서/, '판 쪽 서류는', '인감증명서를 낸다', '이전등록에서 판 쪽은 [매도용 인감증명서나 본인서명사실확인서를|인감증명서나 본인서명사실확인서를] [냅니다|건넵니다].']],
    수출말소: [[/수출계약서|신용장/, '수출말소엔 뭐가 드나', '수출계약서가 든다', '수출 말소에는 [수출계약서 같은|수출계약서나 신용장 같은] 수출을 증명하는 서류가 [들어갑니다|필요합니다].'], [/번호판/, '수출말소에 번호판 내나', '번호판을 반납한다', '수출 말소를 할 때는 [등록번호판을|번호판을] [반납합니다|함께 냅니다].'], [/사업자등록증/, '수출업자 서류도 드나', '사업자등록증이 든다', '수출 말소 서류에는 수출업자의 사업자등록증도 [들어갑니다|포함됩니다].'], [/인감증명서|본인서명/, '차주 서류는', '인감증명서가 든다', '수출 말소에서 차주는 [인감증명서나 본인서명사실확인서를|인감증명서 또는 본인서명사실확인서를] [냅니다|준비합니다].']],
    조기폐차: [[/4·5등급/, '조기폐차 대상은', '4·5등급 차가 대상이다', '조기폐차 지원 대상은 배출가스 4·5등급 [경유차 등입니다|차량 등입니다].'], [/5등급[^.]*2026[^.]*(종료|끝)|2026[^.]*5등급[^.]*(종료|끝)/, '5등급 지원은 언제까지', '2026년에 끝난다', '5등급 차의 조기폐차 지원은 2026년에 [끝난다고|종료된다고] [공고됐습니다|발표됐습니다].'], [/5등급/, '조기폐차 대상은', '5등급 차가 대상이다', '조기폐차 지원은 배출가스 5등급 차가 [대상입니다|대상에 들어갑니다].'], [/예산 소진|조기 마감/, '접수는 늘 열려 있나', '예산이 다하면 마감된다', '조기폐차 접수는 예산이 [소진되면|다하면] [일찍 마감될 수 있습니다|조기에 마감될 수 있습니다].'], [/인터넷[^.]*우편|우편[^.]*인터넷/, '조기폐차 신청 방법은', '인터넷·우편으로 낸다', '조기폐차 신청은 [인터넷이나 등기우편으로|인터넷 또는 우편으로] [접수합니다|받습니다].']],
    항만: [[/동부두 1번/, '자동차 부두는 어디인가', '동부두 1번이다', '평택당진항에서 자동차를 처리하는 부두는 [동부두 1번입니다|동부두 1번으로 나옵니다].'], [/인천항[^.]*거점/, '인천항은 어떤 항만인가', '중고차 수출 거점이다', '인천항은 [중고차 수출 거점항만으로|우리나라 중고차 수출 거점으로] [꼽힙니다|소개됩니다].']],
  };
  const factQ = (f: Fact) => { const out: { q: [string, string]; src: string; d: string }[] = []; for (const [re, q, a, d] of FQ[kindOf(f)] || []) { const src = f.sents.find((x) => re.test(x)); if (src && !out.some((o) => o.q[0] === q)) out.push({ q: [q, a], src, d }); } return out; };   // d = 설명(desc)용 답 문장
  type Angle = { id: string; t?: Topic; f?: Fact; q: [string, string][]; src?: Map<string, string>; dq?: Map<string, string> };
  const angles: Angle[] = [
    ...topics.map((t) => ({ id: `T:${t.id}`, t, q: t.q })),
    ...facts.filter((f) => f.sents.length >= 2 && !low && (FACT_WORDS[kindOf(f)] || '').includes(p.word) && (kindOf(f) === '창구' ? !!ansOf(f) : factQ(f).length > 0)).map((f, i) => {
      if (kindOf(f) === '창구') return { id: `F:${i}:창구`, f, q: KIND['창구'].q.filter(([, a]) => !a.includes('{addr}') || !!f.addr) };
      const fq = factQ(f); return { id: `F:${i}:${kindOf(f)}`, f, q: fq.map((o) => o.q), src: new Map(fq.map((o) => [`${o.q[0]}? ${o.q[1]}`, o.src])), dq: new Map(fq.map((o) => [`${o.q[0]}? ${o.q[1]}`, o.d])) };
    }),
  ];
  const own = (a: Angle) => (a.f ? -1 : a.t?.w ? 0 : 1);   // 낱말에 딱 맞는 주제를 먼저
  let angle: Angle | undefined, h1sub = '';
  const ranked = least(angles, (a) => `A:${a.id}`, 'angle').sort((a, b) => (ctx.cityUse.get(`A:${a.id}`) || 0) - (ctx.cityUse.get(`A:${b.id}`) || 0) || own(a) - own(b));
  for (const pass of [0, 1]) {
    for (const a of ranked) {
      cur = a.f;
      const c = a.q.map(([q, an]) => `${fill(q)}? ${fill(an)}`).filter((s) => s.length <= maxSub && ![p.place, p.label, p.sido].some((x) => s.includes(x)) && (pass || !ctx.qUsed.has(`${p.city}|${s.split('?')[0]}`)));
      if (c.length) { angle = a; h1sub = c[H('q') % c.length]; break; }
    }
    if (angle) break;
  }
  if (!angle) throw new Error(`제목 질문을 못 정함: ${p.kw}`);
  ctx.qUsed.add(`${p.city}|${h1sub.split('?')[0]}`); use(`A:${angle.id}`);

  // 2) 절
  const want = 4 + (H('n') % 4);
  const secs: { id: string; h: [string, string]; p: string; alt?: string }[] = [];
  const shown = new Set<Fact>();
  const factSec = (f: Fact, skip = 0) => {
    cur = f; const K = KIND[kindOf(f)]; const body = f.sents.slice(skip, skip + 5);
    for (const s of body) seen.add(s);
    const intro = slot(`K:${kindOf(f)}:intro`, K.intro);
    const out = para(`K:${kindOf(f)}:out:${g === 'X' ? 'X' : 'O'}`, K.out[g === 'X' ? 'X' : 'O']);
    shown.add(f); use(`F:${f.title}`);
    return { id: `F:${f.title}`, h: [fill(K.h[0]), fill(K.h[1])] as [string, string], alt: `${f.title} — ${f.org} 안내`, p: body.length <= 1 ? `${intro} ${body.join(' ')}\n${out}` : `${intro}\n${body.map((s) => `- ${s}`).join('\n')}\n${out}` };
  };
  const topicSec = (t: Topic) => { cur = undefined; use(`S:${t.id}`); return { id: t.id, h: t.h, p: para(`T:${t.id}`, t.s) }; };
  let lead: string, sum2: string;
  if (angle.f) {
    const a0 = angle.src?.get(h1sub) || ansOf(angle.f)!;   // 제목 답이 나온 사실 문장을 첫 문장으로
    const f = (angle.f = { ...angle.f, sents: [a0, ...angle.f.sents.filter((x) => x !== a0)] }); cur = f; const K = KIND[kindOf(f)];
    lead = `${slot(`K:${kindOf(f)}:lead`, K.lead)} ${f.sents[0]}`; seen.add(f.sents[0]);
    sum2 = slot(`K:${kindOf(f)}:sum`, K.sum);
    secs.push(factSec(f, 1));
  } else {
    const t = angle.t!;
    const f0 = least(facts, (f) => `F:${f.title}`, 'f0')[0];
    cur = f0;
    const br = f0 ? (isDong ? POOL.bridgeFactDong : POOL.bridgeFact) : (isDong ? POOL.bridgeNoneDong : POOL.bridgeNone);
    const k = H('br') % br.length;
    lead = `${slot(`T:${t.id}:ans`, t.ans)} ${slot(`br:${f0 ? 'f' : 'n'}${isDong ? 'd' : ''}${k}`, br[k])}`;
    sum2 = slot(`T:${t.id}:fa0s`, t.fa[0]);
    secs.push(topicSec(t));
    if (f0) secs.splice(H('fpos') % 2, 0, factSec(f0));
  }
  // 동 쪽: 그 동의 행정복지센터·무인민원발급기 자료로 절 하나(자료 없는 동은 넣지 않는다)
  const D = isDong && !low ? DONG[p.place] : undefined;
  if (D) {
    const P = POOL.dong; let a: string[] = [], b: string[] = [];
    const tooSame = (xs: string[]) => { const c = new Map<string, number>(); for (const q of xs) { const k = q.replace(/\.$/, '').split(' ').pop()!; c.set(k, (c.get(k) || 0) + 1); } return Math.max(0, ...c.values()) >= 3; };
    dv.cn = D.cn; dv.ca = D.ca;
    for (let t = 0; t < 6; t++) {
      a = [slot('D:ingam', P.ingam), slot('D:sign', P.sign)]; if (D.cn) a.push(slot('D:center', P.center));
      b = [];
      for (const m of D.ms) { dv.mp = m.mp; dv.ma = m.ma; dv.my = m.my; b.push(slot('D:kiosk', P.kiosk)); }
      if (D.ms.length && D.ms.every((m) => m.w)) b.push(slot('D:wonbu', P.wonbu));
      if (D.ms.length) b.push(slot('D:old', P.old));
      b.push(slot('D:gov', P.gov));
      if (!tooSame(a) && !tooSame(b)) break;
    }
    const h = (D.cn ? P.h : P.hM).map(fill) as [string, string];
    secs.splice(Math.min(secs.length, 1 + (H('dpos') % 2)), 0, { id: 'D', h, p: `${a.join(' ')}\n${b.join(' ')}` });
  }
  const usedT = new Set([angle.t?.id]);
  const clash = (id: string) => EXCL.some((gr) => gr.includes(id) && gr.some((x) => x !== id && usedT.has(x)));
  const restT = () => least(topics.filter((t) => !usedT.has(t.id) && !clash(t.id) && !(t.id === 'scrap' && [...shown].some((f) => f.kinds.includes('조기폐차')))), (t) => `S:${t.id}`, 'sec');
  const restF = () => least(facts.filter((f) => !shown.has(f)), (f) => `F:${f.title}`, 'f1');
  const closing = H('close') % 3 === 0 && !low;
  const total = () => nsp([lead, sum2, ...secs.flatMap((s) => [s.h[0], s.p])].join('')) + 420;   // 420 = 요약 나머지 + 맨 아래 질문 3개 어림
  let guard = 0;
  while ((secs.length < want - (closing ? 1 : 0) || total() < 1420) && secs.length < 7 - (closing ? 1 : 0) && guard++ < 9) {
    const f = restF().find((x) => ![...shown].some((y) => kindOf(y) === kindOf(x)));
    if (f && shown.size < 2 && H('f2') % 3 !== 0) { secs.push(factSec(f)); continue; }
    const rt = restT(); const t = rt[0]; if (!t || rt.length <= 4) break;
    usedT.add(t.id); secs.push(topicSec(t));
  }
  if (closing) { cur = undefined; secs.push({ id: 'close', h: [fill(POOL.close.h[H('ch') % POOL.close.h.length]), ''], p: para(`close:${g}`, POOL.close[g]) }); }
  // 질문형 소제목 1~3개
  const canQ = secs.map((s, i) => (s.h[1] ? i : -1)).filter((i) => i >= 0);
  const nQ = Math.min(canQ.length, 1 + (H('nq') % 3));
  const qIdx = new Set(canQ.map((i) => ({ i, h: H(`qh${i}`) })).sort((a, b) => a.h - b.h).slice(0, nQ).map((o) => o.i));
  const hs = new Set<string>();
  const sections = secs.map((s, i) => { let h = s.h[qIdx.has(i) ? 1 : 0]; if (hs.has(h)) h = s.alt || s.h[0]; hs.add(h); return { h, p: s.p }; });

  // 3) 맨 아래 질문 3~5개 — 본문 절에 없는 주제, 본문에 싣지 않은 지역 사실, 방문 질문
  const faq: { q: string; a: string }[] = [];
  const nF = 3 + (H('nf') % 3);
  const ff = restF()[0];
  if (ff && H('ff') % 4 !== 0) { cur = ff; const K = KIND[kindOf(ff)]; const b = ff.sents.filter((s) => !seen.has(s)).slice(0, 2); if (b.length) { b.forEach((s) => seen.add(s)); use(`F:${ff.title}`); faq.push({ q: fill(K.fq), a: `${b.join(' ')} ${slot('factFa', POOL.factFa)}` }); } }
  cur = undefined;
  if (p.unit !== '시·도' && (ds || isDong) && H('fv') % 3 !== 0 && !low) {
    const V = isDong ? POOL.visitDong : POOL.visitCity; const k = H('vq') % V.q.length;
    usedT.add('visitQ');   // 방문 질문이 들어가면 '지하 주차장' 질문(place)은 뺀다
    faq.push({ q: fill(V.q[k]), a: para(`visit:${isDong ? 'd' : 'c'}${k}`, isDong ? [V.a[0], V.a[1], V.a[k === 1 ? 2 : k === 2 ? 3 : 2 + (H('va') % 2)]] : k === 2 ? [V.a[2], V.a[1], V.a[3]] : [V.a[0], V.a[1], V.a[3]]) });
  }
  for (const t of restT()) { if (faq.length >= nF) break; if (faq.some((x) => x.q === t.fq) || clash(t.id)) continue; usedT.add(t.id); use(`S:${t.id}`); faq.push({ q: t.fq, a: para(`T:${t.id}:fa`, t.fa) }); }
  if (faq.length > 1) faq.splice(H('fo') % faq.length, 0, faq.shift()!);

  // 4) 요약·설명
  const key = low ? 'L' : g;
  const sk = POOL.sumKw[key], ss = POOL.sumStep[key];
  const KEYW = /차종|연식|주행거리|대금|이전|명의|압류|저당|말소|원부|출장비|비용|서류|변속기|보험|범위|팔지/g;
  const kw = (x: string) => new Set(fill(x).match(KEYW) || []);
  const s2 = kw(sum2), same = (x: string) => [...kw(x)].filter((w) => s2.has(w)).length;
  const pick = (xs: string[], salt: string) => xs.map((x, i) => ({ i, c: same(x), h: (H(salt) + i) % xs.length })).sort((a, b) => a.c - b.c || a.h - b.h)[0].i;
  const k1 = pick(sk, 'sk'), k2 = pick(ss, 'ss');
  cur = angle.f;
  const summary = `${slot(`sumKw:${key}${k1}`, sk[k1])} ${sum2} ${slot(`sumStep:${key}${k2}`, ss[k2])}`;
  const tone = (t: string) => (yo ? toYo(t) : t);
  // 설명(seo-meta): 검색어(지역 + 업종 말)를 앞에 두고 첫 문장은 제목 질문의 답. 72~80자가 안 되면 같은 묶음의 다른 검색어·지역으로 채운다.
  // 주소·날짜·출처만 적은 문장은 쓰지 않는다. 앞머리 꼴은 여러 벌을 쪽 해시로 돌린다.
  const head = lead.split(/(?<=\.)\s+/)[0];
  const rot = <T,>(xs: T[], salt: string) => { const k = xs.length ? H(salt) % xs.length : 0; return [...xs.slice(k), ...xs.slice(0, k)]; };
  const PAD = /\d{2,4}-\d{3,4}|주소는|\d+번?길|[로길] \d|20\d\d[.년] ?\d+월?|\d+월 \d+일|확인했|누리집|옮겼|실었|적혀/;   // 연도만('2026년까지')은 내용이라 둔다
  const DECO = /안내|정리|절차|기준/;
  const fewCommas = (d: string) => d.split(',').length + d.split('·').length - 2 < 4;
  const loc = p.unit === '시·도' ? p.sido : p.label;
  const K = isDong && !p.city.split(' ').some((c) => p.kw.includes(c)) ? `${p.city} ${p.kw}` : p.kw;   // 동 쪽은 시·군 이름이 없을 때만 앞에 붙인다
  const Rg = K.slice(0, K.length - p.word.length).trim();   // 검색어의 지역 부분
  const WORDS: Record<string, string[]> = { B: ['중고차매입', '내차팔기', '중고차출장매입', '중고차팔기'], X: ['중고차수출', '수출차매입', '중고차매입'], S: ['중고차시세', '중고차견적', '내차팔기'], T: ['중고차매매', '중고차판매', '중고차매입'] };
  const [w2, w3] = rot(WORDS[g].filter((x) => x !== p.word), 'dw');
  // 앞머리: 검색어를 문장 성분으로 녹인다 — '{키워드}, 답' · '{지역}에서 {업종 말}을 ~할 때(는) 답' · '{키워드}는 답'(답 앞부분에 주제어가 없을 때)
  const VERB: Record<string, string> = { 중고차매입: '맡길', 차량매입: '맡길', 중고차출장매입: '부를', 내차팔기: '할', 중고차팔기: '할', 중고차시세: '알아볼', 중고차견적: '받을', 중고차매매: '할', 중고차판매: '할', 중고차수출: '맡길', 수출차매입: '맡길', 저신용중고차: '알아볼' };
  const when = `${Rg}에서 ${j(p.word, '을')} ${VERB[p.word] || '알아볼'} 때`;
  const presFor = (x: string) => rot([`${K}, `, `${when}, `, ...(/[가-힣][은는] /.test(x.split(/[.?!]/)[0]) ? [] : [`${when}는 `])], 'dpre');   // 답 첫 문장에 주제어(~은/는)가 있으면 '~때는' 꼴을 쓰지 않는다. '{키워드}는 답'은 읽어 보니 주어가 어긋나 뺐다
  const tl = rot([`${loc} ${w2}·${w3}도 같이 상담합니다.`, `${w2} 문의도 ${loc} 어디서든 받습니다.`, `${loc} 방문 견적에 출장비는 없습니다.`, `${w2}·${w3} 상담도 함께 합니다.`, `${loc}에 있는 차는 방문해 봅니다.`, `${loc}에서는 ${w2}도 함께 봅니다.`, `${loc} ${w2} 문의도 받습니다.`].filter((x) => !low || !/방문/.test(x)), 'dtl');
  const tails = ['', ...tl, ...tl.flatMap((x, i) => tl.slice(i + 1, i + 3).filter((y) => !(/방문/.test(x) && /방문/.test(y))).map((y) => `${x} ${y}`))];
  // 답 문장: 제목의 질문·답 쌍에 바로 답하는 문장 — DQ 에 따로 쓴 것, 없으면 주제 문장(ans·절·질문 답) 가운데 쌍의 낱말이 가장 많이 든 것
  const STOPW = /^(있는|있다|없다|없는|된다|한다|본다|낸다|하면|하나|되나|보나|뭘|뭐가|어떻|언제|누가|어디|무엇|어떤|미리|먼저|같이|함께|그대|이면|전에|뒤에|때는|다면|하는|해도|받는|받나|없이|해야|되는)$/;
  const stems = (x: string) => x.replace(/[?·,]/g, ' ').split(/\s+/).filter((w) => w.length >= 2).map((w) => w.slice(0, 2)).filter((w) => !STOPW.test(w));
  const pair = angle.q.find(([q, an]) => `${fill(q)}? ${fill(an)}` === h1sub);
  const qa: string[] = [];
  if (angle.f && angle.dq?.has(h1sub)) { cur = angle.f; qa.push(angle.dq.get(h1sub)!); }
  if (angle.t && pair) {
    const [q0, a0] = pair, as = stems(a0), qs = stems(q0);
    if (DQ[q0]) qa.push(DQ[q0]);
    const cands = [angle.t.ans, ...angle.t.s, ...angle.t.fa].flatMap((x) => altsOf(x)).filter((x) => !/^\[?(그래서|그런 까닭에|그러면|이때|다만|또|그 |이 )|분들이|질문|이보다|이런 |그때 |둘 가운데|때문|이 차이|그 차이|와 같습니다|이렇게/.test(x));   // 앞 문장에 기대는 문장은 설명에 쓰지 않는다
    const sc = (c: string) => 2 * as.filter((x) => c.includes(x)).length + qs.filter((x) => c.includes(x)).length;
    qa.push(...cands.map((c, i) => ({ c, i, v: sc(c) })).filter((o) => o.v >= 2).sort((x, y) => y.v - x.v || x.i - y.i).slice(0, 3).map((o) => o.c));
  }
  const ans = [...qa.flatMap((x, i) => [0, 1].map((k) => ({ x: slot(`dq:${angle!.t?.id || 'F'}:${i}:${k}`, x), pre: true, hit: true }))),
    ...(angle.t ? [head, ...[0, 1, 2].map((i) => slot(`T:${angle!.t!.id}:d${i}`, angle!.t!.ans))] : angle.f ? [angle.f.sents[0]] : []).filter((x) => !PAD.test(x)).map((x) => ({ x, pre: true, hit: !!angle!.f }))];
  // 지역 사실이 중심인데 답이 주소·날짜뿐이면, 주소 대신 기관 이름으로 답한다
  const FA: Record<string, string> = { 창구: '[자동차 등록 창구는|차량등록 창구는] {org}에 있고, 명의 이전 신청은 [차를 산 쪽이 합니다|사는 쪽이 맡습니다].', 조기폐차: '{ct}의 조기폐차 공고에는 [접수 기간과 대상이 나와|대상과 접수 기간이 실려] 견적과 [견주어 정하시면 됩니다|나란히 놓고 고르시면 됩니다].' };
  if (angle.f && PAD.test(angle.f.sents[0]) && FA[kindOf(angle.f)]) { cur = angle.f; ans.push({ x: slot(`dfa:${kindOf(angle.f)}`, FA[kindOf(angle.f)]), pre: true, hit: true }); }
  for (const [i, t] of sk.entries()) ans.push({ x: slot(`dk${i}:${key}`, t), pre: false, hit: false });
  let desc = '', best = 9;
  outer: for (const a of ans) for (const pr of a.pre ? presFor(a.x) : ['']) for (const t of tails) {
    if (/출장비/.test(t) && /출장/.test(a.x) || /방문해/.test(t) && /방문/.test(a.x)) continue;   // 답과 같은 말을 꼬리로 되풀이하지 않는다
    if (/문의|상담/.test(pr) && pr.includes(a.x.slice(0, 8).match(/문의|상담/)?.[0] || '\u0000')) continue;   // '문의, 견적 문의는' 같은 겹침
    const d = tone(`${pr}${a.x.replace(/\s*\([^()]*\)/g, '')}${t ? ' ' + t : ''}`);   // 괄호 속 주소·누리집 주소는 설명에서 뺀다
    if (d.length < 45 || d.length > 80 || ctx.desc.has(d) || !fewCommas(d) || PAD.test(d) || /까지만|데까지/.test(d) || !d.startsWith(K.split(' ')[0]) && !d.startsWith(p.kw)) continue;
    const tier = (a.hit ? 0 : 3) + (d.length >= 72 ? 0 : 2) + (DECO.test(d) ? 1 : 0) + (a.pre ? 0 : 4);
    if (tier < best) { best = tier; desc = d; }
    if (best === 0) break outer;
  }
  if (!desc) {   // 남는 길: 낱말에 맞는 두 문장, 80자를 넘으면 앞 문장만
    const [a1, a2] = low ? [`${K} 상담은 전화로 사정을 듣고 가능한지 답해 드립니다.`, '할부 조건은 계약서로 서명 전에 확인합니다.'] : [`${K} 문의는 차종과 연식을 듣고 차가 있는 곳에서 견적을 냅니다.`, `${loc} 방문 견적에 출장비는 없습니다.`];
    desc = tone(`${a1} ${a2}`); if (desc.length > 80) desc = tone(a1);
  }
  ctx.desc.add(desc);
  return {
    v: 3, h1sub, desc, lead: tone(lead), summary: tone(summary),
    sections: sections.map((s) => ({ h: s.h, p: tone(s.p) })), faq: faq.map((x) => ({ q: x.q, a: tone(x.a) })),
    _: { angle: angle.id, dong: !!D, facts: shown.size + (angle.f && !shown.has(angle.f) ? 1 : 0), tone: yo ? '해요체' : '합니다체' },
  };
}

// 글 파일(content/pages)이 없는 쪽 전부를 시·군 → (wave 1 은 뒤로) → 주소 순으로 한 번에 짠다(순번이 빌드마다 같다). 그 밖의 쪽은 해시로 따로 짠다.
let PLAN: Map<string, Combo3> | undefined;
function plan() {
  if (PLAN) return PLAN;
  PLAN = new Map();
  const cnt = new Map<string, number>(), qUsed = new Set<string>(), desc = new Set<string>();
  const n = (key: string, V: number) => { const k = cnt.get(key) || 0; cnt.set(key, k + 1); return (k * stride(V)) % V; };
  const w1 = (p: Page) => +(p.wave === 1);   // wave 1 은 옛 조합기가 그리므로 질문·순번을 나중에 받는다
  const pages = ALL_PAGES.filter((p) => !hasFile(p)).sort((a, b) => (a.city < b.city ? -1 : a.city > b.city ? 1 : w1(a) - w1(b) || (a.slug < b.slug ? -1 : 1)));
  let city = '', cityUse = new Map<string, number>();
  for (const p of pages) {
    if (p.city !== city) { city = p.city; cityUse = new Map(); }
    PLAN.set(p.slug, compose(p, { n, cityUse, qUsed, desc }));
  }
  return PLAN;
}
export function composed3(p: Page): Combo3 {
  const hit = plan().get(p.slug);
  if (hit) return hit;
  const c = new Map<string, number>();
  return compose(p, { n: (key, V) => { const k = c.get(key) || 0; c.set(key, k + 1); return (hash(`${p.slug}|${key}`) + k) % V; }, cityUse: new Map(), qUsed: new Set(), desc: new Set() });
}
