// 사이트 설정 — 연락처·도메인은 이 파일만 고치면 전 페이지에 반영된다.
// 근거: FACTS.md — 사업자등록증·업체 엑셀(사용자 제공 2026-12-23), 유튜브 채널 소개. 화면 이름 '배감독 중고차'는 임시(사용자 확인 전).

export const SITE_URL = process.env.SITE_URL || 'https://yellocar.kr'; // 도메인은 여기 한 곳(+ data/drip.json siteUrl). www 를 붙이려면 이 값만 바꾼다 — canonical·사이트맵·og·RSS 가 모두 여기서 나온다
export const BRAND = '배감독 중고차';
export const SITE_NAME = `${BRAND} | 경기·충청·인천 중고차 매입·수출`;
export const REGIONS = '경기·충청·인천';

export const CONTACT = { phone: '010-8973-4900', blog: 'https://www.youtube.com/@BAEgamdok-Tv' };   // blog = 유튜브 채널(틀의 필드 이름을 그대로 씀)
export const KAKAO = 'https://open.kakao.com/o/sHMt1POi';   // 채널 소개의 카카오톡 1:1 상담
export const YOUTUBE = CONTACT.blog;
// 사업자등록증(2026-08-04 발급본) 그대로. 대표 생년월일은 싣지 않는다
export const BUSINESS = { legalName: '울동네중고차수출판매매입상담', owner: '배순식', regNo: '470-13-02890', address: '인천광역시 미추홀구 석정로162번길 55-13, 4층(도화동)', type: '서비스업 · 중고차판매' };

// 순차 오픈: 이 묶음 이하의 페이지만 빌드·사이트맵·내부링크에 포함된다 (data/drip.json: 오픈일부터 2일마다 한 묶음, 4묶음)
import drip from '../data/drip.json';
export const BUILD_DATE = (process.env.BUILD_DATE || new Date(Date.now() + 9 * 3600e3).toISOString()).slice(0, 10);
export const OPEN_WAVE = Number(process.env.OPEN_WAVE) ||
  Math.max(1, Math.min(drip.maxWave, Math.floor((Date.parse(BUILD_DATE) - Date.parse(drip.launch)) / 864e5 / drip.everyDays) + 1));

export const UPDATED = '2026-12-28'; // 본문 개정일 — 본문·title·h1 을 바꾼 날 올린다(sitemap lastmod·화면 '최종 수정'·dateModified 가 여기서 나온다)

export const tel = `tel:${CONTACT.phone.replace(/[^0-9]/g, '')}`;
export const sms = `sms:${CONTACT.phone.replace(/[^0-9]/g, '')}`;   // 틀 호환 — 이 사이트의 문의는 전화·카카오톡

// title: `{키워드} {h1 수식어} | {상호}` — 40자를 넘으면 상호를 빼고, 그래도 넘으면 수식어도 뺀다(composer-patterns §5-3)
export const kwTitle = (kw: string, sub: string, sep = ' ') => {   // sep ', ' = 풀린 형식(v 3): '키워드, 그 글의 답'
  const h = sub && `${kw}${sep}${sub}`.length <= 40 ? `${kw}${sep}${sub}` : kw;
  return !h.includes(BRAND) && `${h} | ${BRAND}`.length <= 40 ? `${h} | ${BRAND}` : h; // 상호가 검색어와 같아 앞에 이미 있으면 붙이지 않는다(seo-meta: 같은 낱말 두 번 금지)
};

// meta keywords — 상호 맨 앞, 겹치지 않게, 76자 안에서 채운다(site-launch 메타 키워드 줄)
export const kwMeta = (own: string[]) => {
  const out: string[] = [];
  for (const x of [BRAND, ...own, '중고차매입', '내차팔기', '중고차수출', '중고차견적', '중고차시세', '중고차출장매입', '수출차매입', '중고차매매', '중고차판매', '차량매입', '무료출장견적'])
    if (!out.includes(x) && [...out, x].join(', ').length <= 76) out.push(x);
  return out.join(', ');
};

// og·트위터 카드: public/og/<key>.jpg (scripts/make_og.py 로 생성)
export const shareMeta = (key: string, alt: string, o: { title?: string; description?: string; url?: string } = {}) => {
  const images = [{ url: `${SITE_URL}/og/${encodeURIComponent(key)}.jpg`, width: 1200, height: 630, alt }];
  return {
    openGraph: { type: 'website' as const, siteName: BRAND, locale: 'ko_KR', ...o, images },
    twitter: { card: 'summary_large_image' as const, title: o.title, description: o.description, images },
  };
};

// 서치어드바이저(네이버)·서치콘솔(구글) 소유확인 — content 값만 (도메인 등록 뒤 받기)
export const NAVER_VERIFY = '08f22bdf79b62e23de34291984e6a73bbada8884';
export const GOOGLE_VERIFY = 'L2DRTSKnpu_rMt8EYtxuxBM6t4APyJcKBFv_parEhio';

// 영상 칸에 적는 글귀 — 유튜브 제목에 적힌 낱말 가운데 이 사이트가 하는 일만(해시태그·다루지 않는 낱말 제외). 영상 내용 설명이 아니다.
export const videoLabel = (raw: string, n: number) => `배감독TV 영상 ${n} — ${raw.includes('출장견적매입') ? '중고차 출장 견적 매입·수출' : '중고차 수출'}`;

// 내용이 드러나는 영상 이름 — 썸네일 그림이나 유튜브 제목에 적힌 말 그대로(지어 붙이지 않는다). 없는 영상은 videoLabel.
export const VIDEO_NAME: Record<string, string> = {
  rz8W4Cn5PYU: '독도라구요! 전국 무료 출장견적',
  wPCaNd3WsNc: '차 팔러 가지 마세요! 전국 무료 출장매입',
  oDb4azHAc3k: '폐차하려던 낡은 경차, 수출 견적부터 받으래요',
  iGD_9JVo7e8: '폐차비 0원인 줄 알았는데…',
  cJwAuFJ0FBw: '부르면 갑니다, 전국 무료 출장견적',
};
