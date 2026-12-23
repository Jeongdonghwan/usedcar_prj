// 자주 묻는 질문 목록 — 대표 주소는 예전 주소 /board/product/list.html?board_no=6 (scripts/postbuild.py 가 이 화면을 그 파일로도 내보낸다).
// /qna/ 는 같은 화면이고 canonical 이 예전 주소를 가리킨다. 사이트맵·메뉴에는 예전 주소만 싣는다.
import type { Metadata } from 'next';
import { JsonLd, Crumbs, Cta } from '../../components/Common';
import { BRAND, REGIONS, SITE_URL, shareMeta } from '../../lib/site';
import { FAQ_PATH, GUIDE_PATH } from '../../lib/data';
import { getQnas, qnaEncodedPath } from '../../lib/qna';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd } from '../../lib/jsonld';

const T = `중고차매입·중고차수출 자주 묻는 질문, 서류·명의 이전 | ${BRAND}`;
const D = `${REGIONS} 중고차매입·중고차수출 자주 묻는 질문. 필요한 서류, 명의 이전 기한, 압류·저당, 수출 말소, 출장 견적 비용.`;
export const metadata: Metadata = {
  title: T, description: D, alternates: { canonical: `${SITE_URL}${FAQ_PATH}` },
  ...shareMeta('faq', `자주 묻는 질문 - ${BRAND}`, { title: T, description: D, url: `${SITE_URL}${FAQ_PATH}` }),
};

export default function QnaList() {
  const qs = getQnas();
  const crumbs = [{ name: '홈', path: '/' }, { name: '자주 묻는 질문', path: FAQ_PATH }];
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(qs.map((x) => ({ q: x.q, a: x.answer }))), itemListJsonLd(qs.map((x) => ({ name: x.q, path: qnaEncodedPath(x) })))]} />
      <div className="ph"><div className="wrap">
        <Crumbs items={crumbs} />
        <h1>자주 묻는 질문 <span className="hero-sub">중고차 매입·수출 서류와 명의 이전, 견적</span></h1>
        <div className="ph-lead">차를 팔기 전에 확인할 것을 질문마다 한 쪽씩 두었습니다. 답은 공식 안내에서 확인한 내용만 적었습니다.</div>
      </div></div>
      <div className="wrap hub">
        <h2>질문 {qs.length}개</h2>
        <ul className="qlist">
          {qs.map((x) => <li key={x.slug}><h3><a href={qnaEncodedPath(x)}>{x.q}</a></h3><div className="a">{x.answer}</div></li>)}
        </ul>
        <h2>순서가 궁금하다면</h2>
        <div className="p">견적부터 대금, 명의 이전까지의 순서는 <a href={GUIDE_PATH} className="hl">이용 안내</a>에 한 번에 정리해 두었습니다.</div>
      </div>
      <Cta />
    </main>
  );
}
