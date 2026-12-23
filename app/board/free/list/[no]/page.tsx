// 목록 — 예전 주소 /board/free/list.html?board_no=1|2 로 나간다(scripts/postbuild.py 가 list-<no>.html 로 옮김). canonical 도 그 주소.
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd, Crumbs, Cta, IconPhone } from '../../../../../components/Common';
import { CONTACT, REGIONS, SITE_URL, shareMeta, tel, BRAND } from '../../../../../lib/site';
import { BOARDS, SIDO, OPEN_PAGES, openCities, cityEncodedPath, pageEncodedPath, cityPages } from '../../../../../lib/data';
import { boardMeta } from '../../../../../lib/hub';
import { SVC } from '../../../../../lib/svc';
import { breadcrumbJsonLd, itemListJsonLd, faqJsonLd } from '../../../../../lib/jsonld';

export const dynamicParams = false;
export const generateStaticParams = () => [{ no: '1' }, { no: '2' }];

export function generateMetadata({ params }: { params: { no: string } }): Metadata {
  const no = Number(params.no), b = BOARDS[no];
  if (!b) return {};
  const m = boardMeta(no);
  return { ...m, alternates: { canonical: `${SITE_URL}${b.path}` }, ...shareMeta(`board-${no}`, `${b.name} - ${BRAND}`, { ...m, url: `${SITE_URL}${b.path}` }) };
}

export default function Board({ params }: { params: { no: string } }) {
  const no = Number(params.no), b = BOARDS[no];
  if (!b) notFound();
  const svc = SVC[no === 1 ? '매입' : '수출'];
  const pages = OPEN_PAGES.filter((p) => p.board === no);
  const crumbs = [{ name: '홈', path: '/' }, { name: b.name, path: b.path }];
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd(crumbs), itemListJsonLd(pages.slice(0, 60).map((p) => ({ name: p.kw, path: pageEncodedPath(p) }))), faqJsonLd(svc.qa)]} />
      <div className="ph">
        <div className="wrap">
          <Crumbs items={crumbs} />
          <h1>{b.name} <span className="hero-sub">{REGIONS} {svc.words.slice(0, 3).join('·')}</span></h1>
          <div className="ph-lead">{svc.body[0].p}</div>
          <div className="ph-b"><a className="btn btn-y" href={tel}><IconPhone />{CONTACT.phone}</a><a className="btn btn-line" href={BOARDS[no === 1 ? 2 : 1].path}>{BOARDS[no === 1 ? 2 : 1].name}</a></div>
        </div>
      </div>
      <div className="wrap hub">
        <h2>시·도와 시·군·구에서 찾기</h2>
        <div className="areas">
          {SIDO.filter((s) => openCities(no, s).length).map((s) => (
            <div className="area-r" key={s}>
              <h3><a href={cityEncodedPath(no, s)}>{s}</a></h3>
              <div className="links">{((l) => (l.length ? l : [s]))(openCities(no, s).filter((c) => c !== s)).map((c) => <a key={c} href={cityEncodedPath(no, c)}>{c} <span>({cityPages(no, c).length})</span></a>)}</div>
            </div>
          ))}
        </div>
        <h2>{b.short} 지역별 안내 {pages.length}곳</h2>
        <div className="links kw">{pages.map((p) => <a key={p.slug} href={pageEncodedPath(p)}>{p.kw}<i>{p.sido}</i></a>)}</div>
        {svc.body.slice(1).map((x) => <div key={x.h}><h2>{x.h}</h2><div className="p">{x.p}</div></div>)}
        <h2>{svc.short} 자주 묻는 질문</h2>
        <div className="faq">{svc.qa.map((f) => <details key={f.q}><summary>{f.q}</summary><div className="a">{f.a}</div></details>)}</div>
      </div>
      <Cta />
    </main>
  );
}
