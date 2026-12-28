// 데이터 로더 — data/site-pages.json(키워드 페이지 5,500 · scripts/build_pages.py). 빌드 전용. 전부 조합기 글(mode 'compose').
// 주소: 키워드 페이지 /board/free/<키워드>/ · 지역 허브 /board/free/list/<1|2>/<시도·시군구>/ · 목록(예전 주소 그대로) /board/free/list.html?board_no=1|2
import pagesData from '../data/site-pages.json';
import fs from 'fs';
import path from 'path';
import queue from '../data/written.json';
import numbered from '../data/numbered.json';
import { OPEN_WAVE, BUILD_DATE } from './site';
import hold from '../data/hold.json';

export interface Page {
  n: number; no: number; kw: string; slug: string; label: string; place: string; city: string;
  full: string; word: string; service: string; mod: string; unit: string; prio: number; wave: number; parent: string; sido: string;
  mode?: string; vol: number; board: number;   // board 1 = 지역별 중고차매입(수출 단어 빼고 전부), 2 = 지역별 중고차수출
}

// JSON 의 slug 는 빌드 폴더 경로('board/free/<키워드>') — 여기서는 끝 칸만 쓴다
export const ALL_PAGES = (pagesData.pages as unknown as Page[]).map((p) => ({ ...p, slug: p.slug.split('/').pop()! }));
export const SIDO = pagesData.sido as string[];
const CITIES = pagesData.cities as Record<string, string[]>;
// 새로 쓴 글(content/pages/<키워드>.json, composer-patterns §5-7): data/written.json 에 공개일이 잡혔고 그날이 된 쪽만 연다.
// 목록에 올리고 날짜를 잡는 것은 scripts/queue_written.py(점검을 통과한 글만, 하루 perDay 쪽). 날짜가 없는 글은 써 두기만 한 것이다.
const WDIR = path.join(process.cwd(), 'content', 'pages');
const wfiles = new Set(fs.existsSync(WDIR) ? fs.readdirSync(WDIR).map((f) => f.normalize('NFC').replace(/\.json$/, '')) : []);
const WDATE = new Map((queue.items as { slug: string; date: string | null }[]).filter((x) => x.date && x.date <= BUILD_DATE && wfiles.has(x.slug)).map((x) => [x.slug, x.date as string]));
// 예전 주소 규칙 /board/faq/list.html?board_no=<번호> 에 싣는 글(data/numbered.json) — 날짜가 잡힌 번호만 열고, 그 글은 번호 주소 하나로만 나간다
// (빌드는 /board/free/<키워드>/ 로 만들고 scripts/postbuild.py 가 list-<번호>.html 로 옮긴다. 서버 규칙은 scripts/nginx-legacy.conf)
const NUM = new Map((numbered.items as { no: number; slug: string; date: string | null }[]).filter((x) => x.date && x.date <= BUILD_DATE && wfiles.has(x.slug)).map((x) => { WDATE.set(x.slug, x.date as string); return [x.slug, x.no]; }));
const numPath = (p: Page) => (NUM.has(p.slug) ? `/board/faq/list.html?board_no=${NUM.get(p.slug)}` : '');
export const writtenDate = (p: Page) => WDATE.get(p.slug);   // 새로 쓴 글의 공개일(없으면 조합기 글)
export const writtenFile = (p: Page) => path.join(WDIR, `${p.slug}.json`);
// data/hold.json: 묶음이 열려도 닫아 두는 쪽(2026-12-28 사용자 지시 — 5,000쪽만 열고 나머지는 차차)
const HOLD = new Set((hold.slugs as string[]).map((x) => x.normalize('NFC')));
export const OPEN_PAGES = ALL_PAGES.filter((p) => !HOLD.has(p.slug) && (p.wave <= OPEN_WAVE || WDATE.has(p.slug)));

// 예전 도메인에서 살아 있던 주소 4개(data/legacy-urls.json) — 글자 그대로 쓴다. 정적 파일 이름·nginx 규칙은 scripts/postbuild.py·scripts/nginx-legacy.conf
export const BOARDS: Record<number, { name: string; short: string; path: string }> = {
  1: { name: '지역별 중고차매입', short: '중고차매입', path: '/board/free/list.html?board_no=1' },
  2: { name: '지역별 중고차수출', short: '중고차수출', path: '/board/free/list.html?board_no=2' },
};
export const GUIDE_PATH = '/shopinfo/guide.html';
export const FAQ_PATH = '/board/product/list.html?board_no=6';

export const pagePath = (p: Page) => numPath(p) || `/board/free/${p.slug}/`;
export const pageEncodedPath = (p: Page) => numPath(p) || `/board/free/${encodeURIComponent(p.slug)}/`;
export const citySlug = (city: string) => city.replace(/ /g, '-');   // '경기 광주' → '경기-광주'
export const cityPath = (no: number, city: string) => `/board/free/list/${no}/${citySlug(city)}/`;
export const cityEncodedPath = (no: number, city: string) => `/board/free/list/${no}/${encodeURIComponent(citySlug(city))}/`;

const bySlug = new Map(OPEN_PAGES.map((p) => [p.slug, p]));
export function getPage(slug: string): Page | undefined {
  let key = slug;
  try { key = decodeURIComponent(slug); } catch {}
  return bySlug.get(key);
}

// 지역 허브: 목록(1·2)마다 시·도와 시·군·구. 그 목록에 열린 페이지가 있는 곳만. 시·도 허브는 아래 시·군이 하나라도 열렸으면 연다
const openCity = new Set(OPEN_PAGES.flatMap((p) => [`${p.board}|${p.city}`, `${p.board}|${p.sido}`]));
export const openCities = (no: number, sido?: string) => (sido ? CITIES[sido] : SIDO.flatMap((s) => CITIES[s])).filter((c) => openCity.has(`${no}|${c}`));
export const cityOf = (no: number, slug: string) => { let k = slug; try { k = decodeURIComponent(slug); } catch {} return openCities(no).find((c) => citySlug(c) === k); };
export const cityPages = (no: number, city: string) => OPEN_PAGES.filter((p) => p.board === no && p.city === city);
// 허브(시·도, 시·군 목록)의 이름 — 키워드 글('군포 중고차수출')과 같은 말로 시작하지 않게 한다(2026-12-28)
export const hubName = (no: number, c: string) => `${c} ${SIDO.includes(c) ? '시·군별' : '동네별'} ${no === 1 ? '중고차매입' : '중고차수출'}`;
// 열린 글이 3개가 안 되는 목록은 주소·경로에는 두고 noindex + 사이트맵 제외. 3개가 되면 저절로 풀린다.
export const hubPageCount = (no: number, c: string) => OPEN_PAGES.filter((p) => p.board === no && (p.city === c || (SIDO.includes(c) && p.sido === c))).length;
export const hubIndexed = (no: number, c: string) => hubPageCount(no, c) >= 3;
export const sidoOf = (city: string) => SIDO.find((s) => CITIES[s].includes(city))!;

const hash = (s: string) => {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
  return h;
};
export const seedOf = (s: string) => hash(`usedcar::${s}`);
export const rotate = <T,>(arr: T[], seed: string, salt = ''): T[] => {
  if (!arr.length) return arr;
  const k = seedOf(`${seed}::${salt}`) % arr.length;
  return [...arr.slice(k), ...arr.slice(0, k)];
};

// 관련 페이지 — 열린 페이지만. 같은 곳 다른 단어 / 이웃(같은 상위 지역·같은 단위) 같은 단어 / 상위 지역·다른 시·군 같은 단어
const byPlace = new Map<string, Page[]>();
const byWord = new Map<string, Page[]>();
for (const x of OPEN_PAGES) {
  (byPlace.get(x.place) || byPlace.set(x.place, []).get(x.place)!).push(x);
  (byWord.get(x.word) || byWord.set(x.word, []).get(x.word)!).push(x);
}
export function related(p: Page) {
  const sameWord = (byWord.get(p.word) || []).filter((x) => x.slug !== p.slug);
  const samePlace = rotate((byPlace.get(p.place) || []).filter((x) => x.slug !== p.slug), p.slug, 'sp').slice(0, 6);
  const sameCity = rotate(sameWord.filter((x) => x.unit === p.unit && x.parent === p.parent), p.slug, 'rel').slice(0, 6);
  const ups: Page[] = [];
  const push = (u?: Page) => { if (u && !ups.includes(u) && !sameCity.includes(u)) ups.push(u); };
  for (const k of [p.parent, p.city, p.sido]) push(sameWord.find((x) => x.place === k));
  rotate(sameWord.filter((x) => x.parent === p.place), p.slug, 'down').slice(0, 3).forEach(push);
  rotate(sameWord.filter((x) => x.unit === '시·군'), p.slug, 'city').slice(0, 4).forEach(push);
  return { samePlace, sameCity, otherCities: ups.filter((x) => x.slug !== p.slug).slice(0, 5) };
}
