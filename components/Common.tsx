// 공통 UI — 이모지 없이 선 아이콘. 사진은 업체가 준 대표 사진 한 장(public/img/owner.webp)만 쓴다.
// 내부 링크는 <a> — 예전 주소(.html?board_no=)를 그대로 쓰는 목록이 있어 next/link 의 미리 불러오기를 쓰지 않는다.
import { BRAND, BUSINESS, CONTACT, KAKAO, YOUTUBE, REGIONS, UPDATED, tel } from '../lib/site';
import { BOARDS, GUIDE_PATH, FAQ_PATH } from '../lib/data';

export const EXTRA_KW = '울동네모터스중고차수출판매매입상담';
export const EXTRA_PATH = `/${encodeURIComponent(EXTRA_KW)}/`;

export const JsonLd = ({ data }: { data: object | object[] }) => (
  <>{(Array.isArray(data) ? data : [data]).map((d, i) => <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(d).replace(/</g, '\\u003c') }} />)}</>
);

export const Svg = ({ d, size = 18 }: { d: string; size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>
);
export const IconPhone = () => <Svg d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.4 1.8.7 2.7a2 2 0 0 1-.5 2.1L8 9.8a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.7.7a2 2 0 0 1 1.7 2z" />;
export const IconMsg = () => <Svg d="M21 11.5a8.4 8.4 0 0 1-8.5 8.3 8.7 8.7 0 0 1-3.8-.9L3 20.5l1.7-4.9a8.1 8.1 0 0 1-.7-3.3A8.4 8.4 0 0 1 12.5 4 8.4 8.4 0 0 1 21 11.5z" />;
export const IconArrow = () => <Svg d="M5 12h14M13 6l6 6-6 6" size={16} />;
export const IconPlay = () => <svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg>;

export const IconCheck = () => <svg className="ck" width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="12" fill="currentColor" /><path d="M7 12.4l3.2 3.2L17 8.8" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" /></svg>;
// 구역 머리 위 영문 꼬리표(기울인 세리프) — 꾸밈이라 읽기 프로그램에는 숨긴다
export const Lb = ({ children }: { children: string }) => <span className="lb sf" lang="en" aria-hidden="true">{children}</span>;

export const NAV: [string, string][] = [
  [BOARDS[1].name, BOARDS[1].path], [BOARDS[2].name, BOARDS[2].path], ['이용 안내', GUIDE_PATH], ['자주 묻는 질문', FAQ_PATH], ['영상', '/videos/'], ['소개', '/about/'],
];

// 머리 — 짙은 히어로 위에서는 투명, 내려가면 흰 바탕. 좁은 화면은 메뉴를 접는다(<details>, 스크립트 없음).
export function Header() {
  return (
    <header className="hd">
      <div className="wrap hd-in">
        <a className="logo" href="/" aria-label={`${BRAND} 홈`}><b>배감독</b><span>중고차</span></a>
        <nav className="nav" aria-label="주 메뉴">{NAV.map(([n, h]) => <a key={h} href={h}>{n}</a>)}</nav>
        <a className="hd-tel" href={tel}><IconPhone /><span>{CONTACT.phone}</span></a>
        <details className="mn">
          <summary aria-label="메뉴 열기"><i /><i /><i /></summary>
          <nav aria-label="주 메뉴(좁은 화면)">{NAV.map(([n, h]) => <a key={h} href={h}>{n}</a>)}</nav>
        </details>
      </div>
    </header>
  );
}

export function Crumbs({ items }: { items: { name: string; path: string }[] }) {
  return (
    <nav className="crumbs" aria-label="현재 위치">
      {items.map((it, i) => i < items.length - 1
        ? <span key={i}><a href={it.path}>{it.name}</a><i aria-hidden="true">›</i></span>
        : <span key={i} aria-current="page">{it.name}</span>)}
    </nav>
  );
}

// 문의 띠 — 페이지 끝마다. 전화번호를 가장 크게.
export function Cta({ title = '차가 있는 곳을 알려 주세요', text = '차종과 연식, 주행거리를 말씀해 주시면 방문 시간을 잡습니다. 견적만 받으셔도 비용은 없습니다.' }: { title?: string; text?: string }) {
  return (
    <section className="cta">
      <i className="ring r1" aria-hidden="true" /><i className="ring r2" aria-hidden="true" />
      <div className="wrap cta-in" data-reveal>
        <Lb>Call us</Lb>
        <h2>{title}</h2>
        <a className="cta-tel" href={tel} aria-label={`전화 ${CONTACT.phone}`}>{CONTACT.phone}</a>
        <div className="cta-t">{text}</div>
        <div className="cta-b">
          <a className="btn btn-y" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconMsg />카카오톡 1:1 상담</a>
        </div>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="ft">
      <div className="wrap ft-in">
        <div className="ft-a">
          <div className="logo logo-ft"><b>배감독</b><span>중고차</span></div>
          <div className="ft-d">{REGIONS} 중고차 매입·수출 — 무료 출장 견적, 현장 대금 지급, 당일 명의 이전</div>
          <a className="ft-tel" href={tel}>{CONTACT.phone}</a>
        </div>
        <div className="ft-m">
          <strong>메뉴</strong>
          {NAV.map(([n, h]) => <a key={h} href={h}>{n}</a>)}
          <a href={EXTRA_PATH}>{EXTRA_KW}</a>
        </div>
        <div className="ft-m">
          <strong>채널</strong>
          <a href={YOUTUBE} target="_blank" rel="noopener noreferrer">유튜브 배감독TV(중고차감독)</a>
          <a href={KAKAO} target="_blank" rel="noopener noreferrer">카카오톡 1:1 상담</a>
          <a href="/sitemap.xml">사이트맵</a>
        </div>
        <dl className="ft-biz">
          <div><dt>상호</dt><dd>{BUSINESS.legalName}</dd></div>
          <div><dt>대표</dt><dd>{BUSINESS.owner}</dd></div>
          <div><dt>사업자등록번호</dt><dd>{BUSINESS.regNo}</dd></div>
          <div><dt>주소</dt><dd>{BUSINESS.address}</dd></div>
          <div><dt>업태·종목</dt><dd>{BUSINESS.type}</dd></div>
          <div><dt>최종 수정</dt><dd><time dateTime={UPDATED}>{UPDATED}</time></dd></div>
        </dl>
      </div>
    </footer>
  );
}

export function StickyBar() {
  return (
    <div className="sticky" role="region" aria-label="빠른 문의">
      <a href={tel}><IconPhone />전화 문의</a>
      <a href={KAKAO} target="_blank" rel="noopener noreferrer"><IconMsg />카카오톡</a>
    </div>
  );
}

// 준비 서류 표 — 이용 안내·메인·별도 키워드 페이지가 같이 쓴다(FACTS.md: 공식 안내에서 확인한 것)
export const DOCS: [string, string, string][] = [
  ['국내 매입(명의 이전)', '자동차등록증 · 신분증 · 자동차 매도용 인감증명서(또는 본인서명사실확인서)', '이전등록신청서와 자동차양도증명서는 현장에서 함께 작성합니다.'],
  ['수출 매입(말소등록)', '자동차등록증 · 신분증 · 등록번호판 · 인감증명서', '등록번호판은 차에 달린 채로 함께 넘기시면 됩니다.'],
  ['공동명의·대리인', '명의자 모두의 서류, 나오지 못하는 분의 위임장과 인감증명서', '사정에 따라 달라 전화로 먼저 확인해 드립니다.'],
  ['압류·저당이 있는 차', '자동차등록원부(갑부 압류 · 을부 저당) 조회', '남아 있으면 이전·말소가 되지 않아 먼저 정리해야 합니다.'],
];
export function DocsTable({ head = ['경우', '차주가 준비할 것', '참고'], rows = DOCS }: { head?: string[]; rows?: [string, string, string][] }) {
  return (
    <div className="tbl-w">
      <table className="tbl">
        <thead><tr>{head.map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map(([a, b, c]) => <tr key={a}><th scope="row">{a}</th><td>{b}</td><td>{c}</td></tr>)}</tbody>
      </table>
    </div>
  );
}
