// 키워드 페이지 — 레이 구조: 분류 줄 → h1(키워드 + 수식어) → 설명 → 핵심 요약 + 정보 칸 4 → 번호 절 8 → FAQ 5 → 관련 링크 3묶음
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd, Crumbs, Cta, IconPhone, IconMsg } from '../../../../components/Common';
import { BRAND, CONTACT, KAKAO, SITE_URL, UPDATED, shareMeta, tel, kwMeta } from '../../../../lib/site';
import { BOARDS, GUIDE_PATH, FAQ_PATH, OPEN_PAGES, getPage, writtenDate, pageEncodedPath, cityEncodedPath, related, hubName } from '../../../../lib/data';
import { ray } from '../../../../lib/compose';
import { Rich } from '../../../../components/Rich';
import { breadcrumbJsonLd, faqJsonLd, serviceJsonLd, webPageJsonLd, itemListJsonLd } from '../../../../lib/jsonld';

export const dynamicParams = false;
export const generateStaticParams = () => OPEN_PAGES.map((p) => ({ slug: p.slug }));

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPage(params.slug);
  if (!p) return {};
  const r = ray(p);
  const url = `${SITE_URL}${pageEncodedPath(p)}`;
  return {
    title: r.title, description: r.description, alternates: { canonical: url },
    keywords: kwMeta([p.kw, p.word, ...r.svc.words, p.sido]),
    ...shareMeta(p.slug, `${p.kw} - ${BRAND}`, { title: r.title, description: r.description, url }),
  };
}

export default function Page({ params }: { params: { slug: string } }) {
  const p = getPage(params.slug);
  if (!p) notFound();
  const r = ray(p);
  const b = BOARDS[p.board];
  const crumbs = [
    { name: '홈', path: '/' }, { name: b.name, path: b.path }, { name: p.sido, path: cityEncodedPath(p.board, p.sido) },
    ...(p.unit === '시·도' ? [] : [{ name: p.city, path: cityEncodedPath(p.board, p.city) }]),
    { name: p.kw, path: pageEncodedPath(p) },
  ];
  const rel = related(p);
  const groups: [string, typeof rel.samePlace][] = [[`${p.label}의 다른 상담`, rel.samePlace], [p.parent ? `${p.parent}의 다른 지역 ${p.word}` : `다른 시·도 ${p.word}`, rel.sameCity], [`넓은 지역 ${p.word}`, rel.otherCities]];
  return (
    <main>
      <JsonLd data={[
        webPageJsonLd({ name: r.title, description: r.description, path: pageEncodedPath(p) }),
        breadcrumbJsonLd(crumbs), faqJsonLd(r.faq),
        serviceJsonLd({ name: p.kw, type: r.svc.name, description: r.description, path: pageEncodedPath(p), area: `${p.sido} ${p.unit === '시·도' ? '' : p.full}`.trim() }),
        itemListJsonLd(groups.flatMap(([, g]) => g).map((x) => ({ name: x.kw, path: pageEncodedPath(x) }))),
      ]} />
      <div className="ph">
        <div className="wrap">
          <Crumbs items={crumbs} />
          <div className="cat">{r.cat}</div>
          <h1><span className="kw">{p.kw}</span> <span className="hero-sub">{r.h1sub}</span></h1>
          <p className="ph-lead">{r.lead}</p>
          <div className="ph-b">
            <a className="btn btn-y" href={tel}><IconPhone />{CONTACT.phone}</a>
            <a className="btn btn-line" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconMsg />카카오톡 1:1 상담</a>
          </div>
          <div className="upd">최종 수정 <time dateTime={writtenDate(p) || UPDATED}>{writtenDate(p) || UPDATED}</time></div>
        </div>
      </div>
      <div className="wrap doc">
        <article className="art">
          <div className="sum">
            <h2>{p.kw} 핵심 요약</h2>
            <p>{r.summary}</p>
            <dl className="facts">{r.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
          </div>
          {r.sections.map((s, i) => (
            <section key={i}><h2><span className="n">{String(i + 1).padStart(2, '0')}</span><span>{s.h}</span></h2><Rich text={s.p} /></section>
          ))}
          <h2 className="h2p">{p.kw} 자주 묻는 질문</h2>
          <div className="faq">{r.faq.map((f) => <details key={f.q} open><summary>{f.q}</summary><div className="a">{f.a}</div></details>)}</div>
          <h2 className="h2p">{p.kw} 관련 안내</h2>
          <div className="rel">
            {groups.filter(([, g]) => g.length).map(([h, g]) => (
              <div key={h}><h3>{h}</h3><div className="links kw">{g.map((x) => <a key={x.slug} href={pageEncodedPath(x)}>{x.kw}</a>)}</div></div>
            ))}
          </div>
        </article>
        <aside className="side">
          <div className="card-k">
            <strong>{p.label} 방문 견적 문의</strong>
            <div className="t">차종·연식·주행거리와 차가 있는 곳을 알려 주세요. 출장 견적은 무료입니다.</div>
            <a className="btn btn-y" href={tel}><IconPhone />{CONTACT.phone}</a>
            <a className="btn btn-line" href={KAKAO} target="_blank" rel="noopener noreferrer"><IconMsg />카카오톡 상담</a>
          </div>
          <div className="card-o"><img src="/img/owner-s.webp" alt={`${BRAND} 대표 배순식`} width={400} height={475} loading="lazy" /><div><b>대표 배순식</b><span>유튜브 배감독TV(중고차감독) 운영</span></div></div>
          <nav className="side-l" aria-label="함께 보는 안내">
            <a href={b.path}>{b.name} 목록</a>
            <a href={cityEncodedPath(p.board, p.city)}>{hubName(p.board, p.city)}</a>
            <a href={BOARDS[p.board === 1 ? 2 : 1].path}>{BOARDS[p.board === 1 ? 2 : 1].name}</a>
            <a href={GUIDE_PATH}>이용 안내 — 견적·매입·이전 순서</a>
            <a href={FAQ_PATH}>자주 묻는 질문</a>
            <a href="/videos/">배감독TV 영상 모음</a>
            <a href="/about/">소개·사업자 정보</a>
          </nav>
        </aside>
      </div>
      <Cta title={`${p.label}, 차가 있는 곳으로 갑니다`} />
    </main>
  );
}
