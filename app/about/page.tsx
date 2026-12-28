import type { Metadata } from 'next';
import { JsonLd, Crumbs, Cta, EXTRA_KW, EXTRA_PATH } from '../../components/Common';
import { BRAND, BUSINESS, CONTACT, KAKAO, YOUTUBE, REGIONS, SITE_URL, shareMeta, tel } from '../../lib/site';
import { BOARDS, GUIDE_PATH, FAQ_PATH } from '../../lib/data';
import { breadcrumbJsonLd } from '../../lib/jsonld';

const T = `${BRAND} 소개, ${REGIONS} 중고차매입·중고차수출 출장 견적`;
const D = `${BRAND}는 ${REGIONS} 중고차매입·중고차수출 견적을 방문해서 상담합니다. 무료 출장 견적, 현장 대금 지급. 사업자 정보와 오시는 길`;
export const metadata: Metadata = {
  title: T, description: D, alternates: { canonical: '/about/' },
  ...shareMeta('about', `${BRAND} 소개`, { title: T, description: D, url: `${SITE_URL}/about/` }),
};

export default function About() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }];
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <div className="ph ph-noface"><div className="wrap">
        <Crumbs items={crumbs} />
        <h1>{BRAND} 소개 <span className="hero-sub">중고차 매입·수출, 무료 출장 견적 상담</span></h1>
      </div></div>
      <div className="wrap hub about">
        <img src="/img/owner.webp" alt={`${BRAND} 대표 배순식`} width={800} height={950} />
        <div>
          <h2>타던 차, 이렇게 정리해 드립니다</h2>
          <div className="p">{BRAND}는 타던 차를 사들이는 매입과 수출 견적을 상담합니다. 차가 있는 곳으로 방문해 무료로 견적을 내고, 매입하면 현장에서 대금을 드리며 그날 명의 이전까지 마칩니다.</div>
          <div className="p">{REGIONS} 지역의 문의를 이 사이트에 지역별로 정리했고, 전국 출장 견적 상담도 받습니다. 유튜브 채널 배감독TV(중고차감독)를 함께 운영합니다.</div>
          <h2>사업자 정보</h2>
          <dl className="biz">
            <div><dt>상호</dt><dd>{BUSINESS.legalName}</dd></div>
            <div><dt>대표</dt><dd>{BUSINESS.owner}</dd></div>
            <div><dt>사업자등록번호</dt><dd>{BUSINESS.regNo}</dd></div>
            <div><dt>사업장 주소</dt><dd>{BUSINESS.address}</dd></div>
            <div><dt>업태·종목</dt><dd>{BUSINESS.type}</dd></div>
            <div><dt>전화</dt><dd><a href={tel}>{CONTACT.phone}</a></dd></div>
            <div><dt>카카오톡</dt><dd><a href={KAKAO} target="_blank" rel="noopener noreferrer">1:1 상담 열기</a></dd></div>
            <div><dt>유튜브</dt><dd><a href={YOUTUBE} target="_blank" rel="noopener noreferrer">배감독TV(중고차감독)</a></dd></div>
          </dl>
          <div className="note">'{BRAND}'는 이 사이트의 이름이고, 사업자등록증의 상호는 위에 적은 그대로입니다.</div>
          <h2>바로 가기</h2>
          <div className="links kw">
            <a href={BOARDS[1].path}>{BOARDS[1].name}</a><a href={BOARDS[2].path}>{BOARDS[2].name}</a><a href={GUIDE_PATH}>이용 안내</a><a href={FAQ_PATH}>자주 묻는 질문</a><a href="/videos/">영상 모음</a><a href={EXTRA_PATH}>{EXTRA_KW}</a>
          </div>
        </div>
      </div>
      <Cta />
    </main>
  );
}
