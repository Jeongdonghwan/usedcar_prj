// 지역 허브 — 목록(1·2) 아래 시·도, 시·군·구. 링크 + 지역 요약. 경로: 홈 › 목록 › 시도 › 시군구
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd, Crumbs, Cta, IconPhone } from '../../../../../../components/Common';
import { CONTACT, SITE_URL, shareMeta, tel, BRAND } from '../../../../../../lib/site';
import { BOARDS, SIDO, openCities, cityOf, cityPages, citySlug, cityEncodedPath, pageEncodedPath, sidoOf, hubName, hubIndexed, GUIDE_PATH, FAQ_PATH } from '../../../../../../lib/data';
import { hubMeta, hubSummary, hubKids } from '../../../../../../lib/hub';
import { breadcrumbJsonLd, itemListJsonLd } from '../../../../../../lib/jsonld';

export const dynamicParams = false;
export const generateStaticParams = () => [1, 2].flatMap((no) => openCities(no).map((c) => ({ no: String(no), city: citySlug(c) })));

export function generateMetadata({ params }: { params: { no: string; city: string } }): Metadata {
  const no = Number(params.no), c = cityOf(no, params.city);
  if (!c) return {};
  const m = hubMeta(no, c, SIDO.includes(c) ? openCities(no, c) : [...new Set(hubKids(c))]), url = `${SITE_URL}${cityEncodedPath(no, c)}`;
  return { ...m, alternates: { canonical: url }, ...(hubIndexed(no, c) ? {} : { robots: { index: false, follow: true } }), ...shareMeta(`hub-${no}-${citySlug(c)}`, `${hubName(no, c)} - ${BRAND}`, { ...m, url }) };
}

export default function Hub({ params }: { params: { no: string; city: string } }) {
  const no = Number(params.no), c = cityOf(no, params.city);
  if (!c) notFound();
  const b = BOARDS[no], other = no === 1 ? 2 : 1;
  const isSido = SIDO.includes(c), sido = isSido ? c : sidoOf(c);
  const kids = isSido ? openCities(no, c).filter((x) => x !== c) : [];
  const pages = cityPages(no, c);
  const sibs = isSido ? SIDO.filter((s) => s !== c && openCities(no, s).length) : openCities(no, sido).filter((x) => x !== c && x !== sido);
  const crumbs = [{ name: '홈', path: '/' }, { name: b.name, path: b.path }, { name: sido, path: cityEncodedPath(no, sido) }, ...(isSido ? [] : [{ name: c, path: cityEncodedPath(no, c) }])];
  const sum = hubSummary(no, c, isSido, kids.length);
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd(crumbs), itemListJsonLd([...kids.map((k) => ({ name: hubName(no, k), path: cityEncodedPath(no, k) })), ...pages.map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))])]} />
      <div className="ph">
        <div className="wrap">
          <Crumbs items={crumbs} />
          <h1>{hubName(no, c)} <span className="hero-sub">{no === 1 ? '무료 출장 견적 · 현장 대금 지급 · 당일 이전' : '수출 견적 문의 · 방문 견적 · 말소 절차'}</span></h1>
          <div className="ph-b"><a className="btn btn-y" href={tel}><IconPhone />{CONTACT.phone}</a></div>
        </div>
      </div>
      <div className="wrap hub">
        <h2>{c} 지역 요약</h2>
        {sum.map((t) => <div className="p" key={t}>{t}</div>)}
        {kids.length > 0 && <><h2>{c} 시·군·구 {kids.length}곳</h2><div className="links kw">{kids.map((k) => <a key={k} href={cityEncodedPath(no, k)}>{hubName(no, k)}<i>{cityPages(no, k).length}</i></a>)}</div></>}
        {pages.length > 0 && <><h2>{c}에서 보는 {b.short} 안내 {pages.length}개</h2><div className="links kw">{pages.map((p) => <a key={p.slug} href={pageEncodedPath(p)}>{p.kw}<i>{p.unit === '동' ? '동' : p.word}</i></a>)}</div></>}
        <h2>함께 보는 곳</h2>
        <div className="links">
          {openCities(other).includes(c) && <a href={cityEncodedPath(other, c)}>{hubName(other, c)}</a>}
          {sibs.slice(0, 24).map((s) => <a key={s} href={cityEncodedPath(no, s)}>{hubName(no, s)}</a>)}
          <a href={b.path}>{b.name} 목록</a><a href={GUIDE_PATH}>이용 안내</a><a href={FAQ_PATH}>자주 묻는 질문</a>
        </div>
      </div>
      <Cta title={`${c}, 차가 있는 곳으로 갑니다`} />
    </main>
  );
}
