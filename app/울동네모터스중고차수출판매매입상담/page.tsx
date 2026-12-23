// 별도 키워드 1쪽 — '울동네모터스중고차수출판매매입상담'(띄어쓰기 없이 그대로). 5,500쪽과 따로, 늘 열려 있다.
// title·meta description·meta keywords 에 한 번씩. 사업자등록증 상호는 '모터스'가 없는 '울동네중고차수출판매매입상담' — 사업자 정보는 등록증대로 적는다.
import type { Metadata } from 'next';
import { JsonLd, Crumbs, Cta, DocsTable, IconPhone, IconMsg, EXTRA_KW, EXTRA_PATH } from '../../components/Common';
import { BRAND, BUSINESS, CONTACT, KAKAO, REGIONS, SITE_URL, UPDATED, shareMeta, tel } from '../../lib/site';
import { BOARDS, GUIDE_PATH, FAQ_PATH, OPEN_PAGES, pageEncodedPath } from '../../lib/data';
import { SVC } from '../../lib/svc';
import { breadcrumbJsonLd, faqJsonLd, webPageJsonLd } from '../../lib/jsonld';

const SUB = '무료 출장 견적·당일 매입';
const T = `${EXTRA_KW} ${SUB}`;
const D = `${EXTRA_KW} — ${REGIONS} 중고차 매입·수출 견적을 차가 있는 곳으로 방문해 상담합니다. 전화 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: T, description: D, keywords: [EXTRA_KW, '중고차매입', '중고차수출', '중고차견적', '내차팔기'].join(', '),
  alternates: { canonical: `${SITE_URL}${EXTRA_PATH}` },
  ...shareMeta('extra', `${EXTRA_KW} - ${BRAND}`, { title: T, description: D, url: `${SITE_URL}${EXTRA_PATH}` }),
};

const SECS: [string, string][] = [
  [`${EXTRA_KW}, 어떤 상담인가`, `이 이름으로 찾아오신 분께 안내하는 일은 세 가지입니다. 타던 차를 사들이는 매입, 해외로 보내는 수출 견적, 그리고 내 차가 얼마쯤인지 묻는 시세·견적 상담이에요. 화면에 보이는 이름은 ${BRAND}이고 사업자등록증의 상호는 ${BUSINESS.legalName}입니다. 어느 이름으로 찾으셨든 전화 ${CONTACT.phone}으로 연결됩니다.`],
  ['매입 — 차가 있는 곳에서 견적을 냅니다', SVC['매입'].body[0].p],
  ['대금과 명의 이전', `${SVC['매입'].body[1].p} ${SVC['매입'].body[2].p}`],
  ['수출 견적 문의', `${SVC['수출'].body[0].p} ${SVC['수출'].body[1].p}`],
  ['시세만 물어보셔도 됩니다', SVC['시세·견적'].body[1].p],
];
const QA = [SVC['매입'].qa[0], SVC['매입'].qa[1], SVC['수출'].qa[0], SVC['수출'].qa[2], SVC['시세·견적'].qa[1]];

export default function Extra() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '소개', path: '/about/' }, { name: EXTRA_KW, path: EXTRA_PATH }];
  const top = [...OPEN_PAGES].sort((a, b) => b.vol - a.vol).slice(0, 12);
  return (
    <main>
      <JsonLd data={[webPageJsonLd({ name: T, description: D, path: EXTRA_PATH }), breadcrumbJsonLd(crumbs), faqJsonLd(QA)]} />
      <div className="ph"><div className="wrap">
        <Crumbs items={crumbs} />
        <div className="cat">{REGIONS} · 매입·수출·견적 상담</div>
        <h1><span className="kw">{EXTRA_KW}</span> <span className="hero-sub">{SUB}</span></h1>
        <p className="ph-lead">차가 있는 곳으로 방문해 무료로 견적을 내고, 매입하면 현장에서 대금을 드리며 그날 명의 이전까지 마칩니다. 수출 견적도 함께 문의하실 수 있습니다.</p>
        <div className="ph-b">
          <a className="btn btn-y" href={tel}><IconPhone />{CONTACT.phone}</a>
          <a className="btn btn-line" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconMsg />카카오톡 1:1 상담</a>
        </div>
        <div className="upd">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></div>
      </div></div>
      <div className="wrap doc">
        <article className="art">
          <div className="sum">
            <h2>핵심 요약</h2>
            <p>무료 출장 견적, 당일 매입, 현금 즉시 지급, 당일 이전 완료의 순서로 진행합니다. 수출로 나가는 차는 말소등록으로 마무리하며, 견적만 받고 팔지 않으셔도 비용은 없습니다.</p>
            <dl className="facts">
              <div><dt>상담</dt><dd>중고차 매입 · 수출 견적 · 시세·견적 문의</dd></div>
              <div><dt>지역</dt><dd>{REGIONS} · 전국 출장 상담</dd></div>
              <div><dt>사업자 상호</dt><dd>{BUSINESS.legalName}</dd></div>
              <div><dt>문의</dt><dd>전화 {CONTACT.phone} · 카카오톡 1:1 상담</dd></div>
            </dl>
          </div>
          {SECS.map(([h, p], i) => <section key={h}><h2><span className="n">{String(i + 1).padStart(2, '0')}</span><span>{h}</span></h2><p>{p}</p></section>)}
          <h2 className="h2p">준비 서류</h2>
          <div style={{ marginTop: 18 }}><DocsTable /></div>
          <h2 className="h2p">자주 묻는 질문</h2>
          <div className="faq">{QA.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><div className="a">{f.a}</div></details>)}</div>
          <h2 className="h2p">지역별로 보기</h2>
          <div className="links kw">{top.map((p) => <a key={p.slug} href={pageEncodedPath(p)}>{p.kw}</a>)}</div>
        </article>
        <aside className="side">
          <div className="card-o"><img src="/img/owner-s.webp" alt={`${BRAND} 대표 배순식`} width={400} height={475} loading="lazy" /><div><b>대표 배순식</b><span>사업자등록번호 {BUSINESS.regNo}</span></div></div>
          <nav className="side-l" aria-label="함께 보는 안내">
            <a href={BOARDS[1].path}>{BOARDS[1].name}</a><a href={BOARDS[2].path}>{BOARDS[2].name}</a><a href={GUIDE_PATH}>이용 안내</a><a href={FAQ_PATH}>자주 묻는 질문</a><a href="/videos/">영상 모음</a><a href="/about/">소개·사업자 정보</a>
          </nav>
        </aside>
      </div>
      <Cta />
    </main>
  );
}
