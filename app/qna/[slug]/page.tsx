import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { JsonLd, Crumbs, Cta } from '../../../components/Common';
import { BRAND, SITE_URL, shareMeta } from '../../../lib/site';
import { BOARDS, FAQ_PATH, GUIDE_PATH } from '../../../lib/data';
import { getQnas, getQna, qnaEncodedPath, qnaOgKey } from '../../../lib/qna';
import { breadcrumbJsonLd, faqJsonLd } from '../../../lib/jsonld';

export const dynamicParams = false;
export const generateStaticParams = () => getQnas().map((x) => ({ slug: x.slug }));

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const x = getQna(params.slug);
  if (!x) return {};
  const url = `${SITE_URL}${qnaEncodedPath(x)}`;
  const title = `${x.title} | ${BRAND}`.length <= 40 ? `${x.title} | ${BRAND}` : x.title;
  return { title, description: x.description, alternates: { canonical: url }, ...shareMeta(qnaOgKey(x), x.q, { title, description: x.description, url }) };
}

export default function QnaPage({ params }: { params: { slug: string } }) {
  const x = getQna(params.slug);
  if (!x) notFound();
  const crumbs = [{ name: '홈', path: '/' }, { name: '자주 묻는 질문', path: FAQ_PATH }, { name: x.q, path: qnaEncodedPath(x) }];
  const others = getQnas().filter((o) => o.slug !== x.slug);
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd([{ q: x.q, a: x.answer }])]} />
      <div className="ph"><div className="wrap">
        <Crumbs items={crumbs} />
        <div className="cat">{x.service}</div>
        <h1>{x.q}</h1>
        <p className="ph-lead">{x.answer}</p>
        <div className="upd">작성 <time dateTime={x.date}>{x.date}</time></div>
      </div></div>
      <div className="wrap doc">
        <article className="art">
          <div className="body">
            {x.sections.map((s, i) => (
              <section key={i}><h2><span>{s.h}</span></h2>
                {s.blocks.map((b, k) => typeof b === 'string' ? <p key={k}>{b}</p> : b.ol ? <ol key={k}>{b.items.map((t) => <li key={t}>{t}</li>)}</ol> : <ul key={k}>{b.items.map((t) => <li key={t}>{t}</li>)}</ul>)}
              </section>
            ))}
          </div>
          <h2 className="h2p">다른 질문</h2>
          <div className="links kw">{others.map((o) => <a key={o.slug} href={qnaEncodedPath(o)}>{o.q}</a>)}</div>
        </article>
        <aside className="side">
          <nav className="side-l" aria-label="함께 보는 안내">
            <a href={FAQ_PATH}>자주 묻는 질문 전체</a><a href={GUIDE_PATH}>이용 안내</a>
            <a href={BOARDS[1].path}>{BOARDS[1].name}</a><a href={BOARDS[2].path}>{BOARDS[2].name}</a><a href="/about/">소개·사업자 정보</a>
          </nav>
        </aside>
      </div>
      <Cta />
    </main>
  );
}
