import { SITE_URL, SITE_NAME, BRAND, BUSINESS, CONTACT, YOUTUBE, UPDATED } from './site';
import { existsSync } from 'fs';
import { join } from 'path';

// ListItem 썸네일 — 그 페이지 og 카드: /board/free/<키워드>/ → /og/<키워드>.jpg, /qna/<질문>/ → /og/qna-<질문>.jpg. 파일이 실제로 있을 때만 붙인다
const withOg = (li: Record<string, unknown>) => {
  if (li.image || typeof li.url !== 'string') return li;
  const path = li.url.slice(SITE_URL.length);
  const h = path.match(/^\/board\/free\/list\/(\d)\/([^/]+)\/$/), m = path.match(/^\/(board\/free|qna)\/([^/]+)\/$/);
  if (!h && !m) return li;
  const name = h ? `hub-${h[1]}-${h[2]}.jpg` : `${m![1] === 'qna' ? 'qna-' : ''}${m![2]}.jpg`;
  return existsSync(join(process.cwd(), 'public', 'og', decodeURIComponent(name))) ? { ...li, image: `${SITE_URL}/og/${name}` } : li;
};

// 업체 — 화면 이름·전화·사업자등록증의 상호와 주소(FACTS.md)
export const businessJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'AutoDealer',
  '@id': `${SITE_URL}/#business`,
  name: BRAND,
  legalName: BUSINESS.legalName,
  url: `${SITE_URL}/`,
  image: `${SITE_URL}/og/home.jpg`,
  telephone: CONTACT.phone,
  address: { '@type': 'PostalAddress', addressCountry: 'KR', addressRegion: '인천광역시', addressLocality: '미추홀구', streetAddress: '석정로162번길 55-13, 4층(도화동)' },
  areaServed: ['경기도', '충청남도', '충청북도', '인천광역시'],
  sameAs: [YOUTUBE],
  knowsAbout: ['중고차매입', '내차팔기', '중고차수출', '중고차견적', '중고차시세', '자동차 이전등록', '수출 말소등록'],
});

// 키워드 페이지 — 수정일만(게시일 없음, composer-patterns §5-4). 값은 사이트맵 lastmod·화면 <time> 과 같은 UPDATED
export const webPageJsonLd = (o: { name: string; description: string; path: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'WebPage',
  name: o.name,
  description: o.description,
  url: `${SITE_URL}${o.path}`,
  dateModified: UPDATED,
  inLanguage: 'ko',
  isPartOf: { '@id': `${SITE_URL}/#website` },
});

export const webSiteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: SITE_NAME,
  url: `${SITE_URL}/`,
  inLanguage: 'ko',
  publisher: { '@id': `${SITE_URL}/#business` },
});

export const breadcrumbJsonLd = (items: { name: string; path: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((it, i) => ({ '@type': 'ListItem', position: i + 1, name: it.name, item: `${SITE_URL}${it.path}` })),
});

export const faqJsonLd = (faqs: { q: string; a: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
});

export const serviceJsonLd = (o: { name: string; type: string; description: string; path: string; area: string }) => ({
  '@context': 'https://schema.org',
  '@type': 'Service',
  name: o.name,
  serviceType: o.type,
  description: o.description,
  url: `${SITE_URL}${o.path}`,
  areaServed: { '@type': 'Place', name: o.area },
  provider: { '@id': `${SITE_URL}/#business` },
});

// 캐러셀 ItemList — 같은 도메인 절대 URL, path 는 인코딩된 경로. 개수는 호출하는 쪽에서(메인 30·허브 전체·상세 관련)
export const itemListJsonLd = (items: { name: string; path: string; image?: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'ItemList',
  itemListElement: items.map((it, i) => ({
    '@type': 'ListItem', position: i + 1, url: `${SITE_URL}${it.path}`, name: it.name,
    ...(it.image ? { image: `${SITE_URL}${it.image}` } : {}),
  })).map(withOg),
});
