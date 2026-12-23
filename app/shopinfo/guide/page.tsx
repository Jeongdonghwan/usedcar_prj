// 이용 안내 — 예전 주소 /shopinfo/guide.html 로 나간다(scripts/postbuild.py). 견적·출장·매입·이전·수출 절차, FACTS.md 에 있는 사실만.
import type { Metadata } from 'next';
import { JsonLd, Crumbs, Cta, DocsTable } from '../../../components/Common';
import { BRAND, CONTACT, REGIONS, SITE_URL, shareMeta } from '../../../lib/site';
import { BOARDS, GUIDE_PATH, FAQ_PATH } from '../../../lib/data';
import { SVC, SVC_ORDER, PREP } from '../../../lib/svc';
import { breadcrumbJsonLd, faqJsonLd } from '../../../lib/jsonld';

const T = `중고차매입·중고차수출 절차, 출장 견적부터 명의 이전 | ${BRAND}`;
const D = `${REGIONS} 중고차매입·중고차수출 절차. 무료 출장 견적, 현장 대금 지급, 당일 이전, 수출 말소와 서류. 전화 ${CONTACT.phone}`;
export const metadata: Metadata = {
  title: T, description: D, alternates: { canonical: `${SITE_URL}${GUIDE_PATH}` },
  ...shareMeta('guide', `이용 안내 - ${BRAND}`, { title: T, description: D, url: `${SITE_URL}${GUIDE_PATH}` }),
};

const STEPS: [string, string][] = [
  ['문의', `전화 ${CONTACT.phone} 또는 카카오톡 1:1 상담으로 연락해 주세요. ${PREP.map((x) => x[0]).join(', ')}을 알려 주시면 대략의 범위와 방문할 수 있는 시간을 말씀드립니다.`],
  ['출장 견적', '약속한 시간에 차가 있는 곳으로 갑니다. 외관과 실내, 시동 상태를 확인한 뒤 그 자리에서 금액을 말씀드립니다. 출장 견적에는 비용이 없고, 듣고 나서 팔지 않으셔도 됩니다.'],
  ['매입과 대금 지급', '금액에 동의하시면 그날 매입합니다. 차량 대금은 현장에서 바로 드리며, 받으신 것을 확인한 뒤 서류와 열쇠를 넘기시면 됩니다.'],
  ['명의 이전', '국내에서 다시 등록되는 차는 매입한 날 이전등록까지 마치고 결과를 알려 드립니다. 매매로 넘긴 차는 산 쪽이 매수한 날부터 15일 이내에 이전등록을 신청하도록 정해져 있습니다.'],
  ['수출하는 차의 말소', '수출로 나가는 차는 이전 대신 말소등록으로 마무리합니다. 압류나 저당이 남아 있으면 말소가 되지 않아 먼저 정리해야 하며, 말소 뒤의 수출 절차는 저희 쪽에서 진행합니다.'],
];
const QA = SVC_ORDER.map((k) => SVC[k].qa[2]);

export default function Guide() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '이용 안내', path: GUIDE_PATH }];
  return (
    <main>
      <JsonLd data={[breadcrumbJsonLd(crumbs), faqJsonLd(QA)]} />
      <div className="ph"><div className="wrap">
        <Crumbs items={crumbs} />
        <h1>이용 안내 <span className="hero-sub">출장 견적 · 매입 · 대금 지급 · 명의 이전 · 수출 말소</span></h1>
        <div className="ph-lead">전화부터 명의 이전까지 어떤 순서로 진행되는지, 무엇을 준비하면 되는지 한 쪽에 모았습니다.</div>
      </div></div>
      <div className="wrap hub">
        <h2>진행 순서 다섯 단계</h2>
        <div className="rows">{STEPS.map(([h, t], i) => <div className="row" key={h}><span className="no">{String(i + 1).padStart(2, '0')}</span><div><h3>{h}</h3><div className="t">{t}</div></div></div>)}</div>
        <h2>준비 서류</h2>
        <DocsTable />
        <div className="note">세부 요건은 관할 차량등록 창구의 안내를 따릅니다. 수수료와 과태료 금액은 지자체와 경우에 따라 달라 이 사이트에 적지 않았습니다.</div>
        <h2>압류·저당은 미리 조회해 보세요</h2>
        <div className="p">자동차등록원부 갑부에는 압류가, 을부에는 저당이 적혀 있습니다. 자동차365나 정부24에서 조회할 수 있고, 남아 있으면 이전등록과 말소등록이 되지 않습니다. 조회한 내용을 전화로 알려 주시면 정리 순서를 함께 살펴봅니다.</div>
        <h2>차를 넘기기 전과 넘긴 뒤</h2>
        <div className="p">넘기기 전에는 하이패스 카드와 블랙박스 메모리 카드, 개인 물건을 챙기고 내비게이션에 저장된 주소를 지워 두세요. 넘긴 뒤에는 이전이나 말소가 끝난 것을 확인한 다음 자동차보험을 정리하시면 됩니다.</div>
        <h2>상담 항목별 문의</h2>
        <div className="links kw">
          <a href={BOARDS[1].path}>{BOARDS[1].name}</a><a href={BOARDS[2].path}>{BOARDS[2].name}</a><a href={FAQ_PATH}>자주 묻는 질문</a><a href="/videos/">배감독TV 영상 모음</a><a href="/about/">소개·사업자 정보</a>
        </div>
        <h2>자주 묻는 질문</h2>
        <div className="faq">{QA.map((f) => <details key={f.q}><summary>{f.q}</summary><div className="a">{f.a}</div></details>)}</div>
      </div>
      <Cta />
    </main>
  );
}
