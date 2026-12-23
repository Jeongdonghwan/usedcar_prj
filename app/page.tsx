// 메인(시안 A) — 본문은 components/HomeMain.tsx
import type { Metadata } from 'next';
import HomeMain from '../components/HomeMain';
import { BRAND, CONTACT, REGIONS, SITE_URL, shareMeta, kwMeta } from '../lib/site';

const TITLE = `${REGIONS} 중고차매입·중고차수출, 무료 출장 견적 | ${BRAND}`;
const DESC = `${REGIONS} 중고차매입·내차팔기·중고차수출. 차가 있는 곳에서 무료로 견적을 내고 현장에서 대금을 드립니다. 전화 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: TITLE, description: DESC, alternates: { canonical: '/' },
  keywords: kwMeta(['경기', '충남', '충북', '인천']),
  ...shareMeta('home', `${BRAND} — ${REGIONS} 중고차 매입·수출`, { title: TITLE, description: DESC, url: `${SITE_URL}/` }),
};


export default function Home() { return <HomeMain variant="a" />; }
