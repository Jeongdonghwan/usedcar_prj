// 메인 본문 — app/page.tsx(시안 A)와 app/draft-b/page.tsx(시안 B, 색인 안 함)가 같이 쓴다. variant 는 히어로만 바꾼다.
// 메인 — 사용자가 준 샘플(둥근 면·알약 버튼·큰 숫자·아치 사진) 구성을 따른다: 짙은 히어로 → 약속 세 가지 + 사용자가 준 표지 그림 → 상담 항목 카드 넷 → 절차 → 서류 표 → 영상(가로 1 + 세로 3) → 지역 → 질문 → 전화 띠.
// 문구·사진·영상은 배감독 중고차 것만. 영상은 채널(@BAEgamdok-Tv)에 있는 것 가운데 썸네일에 '저신용' 글자가 없는 것만, 이름은 lib/site.ts 의 VIDEO_NAME.
import { JsonLd, IconPhone, IconArrow, IconCheck, Lb, Cta, DocsTable, EXTRA_KW, EXTRA_PATH } from './Common';
import Video from './Video';
import { BRAND, CONTACT, KAKAO, YOUTUBE, REGIONS, SITE_URL, shareMeta, tel, VIDEO_NAME, kwMeta } from '../lib/site';
import { SVC, PREP } from '../lib/svc';
import { BOARDS, GUIDE_PATH, FAQ_PATH, OPEN_PAGES, openCities, cityEncodedPath, pageEncodedPath } from '../lib/data';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';

const THREE: [string, string][] = [
  ['무료 출장 견적', '차를 몰고 나오실 필요가 없습니다. 집이나 직장 주차장처럼 차가 있는 곳으로 가서 상태를 보고 금액을 말씀드립니다. 견적만 받고 팔지 않으셔도 비용은 없습니다.'],
  ['견적이 맞으면 그날 매입', '견적에 동의하시면 그날 매입합니다. 차량 대금은 현장에서 바로 드리고, 받으신 것을 확인한 뒤 서류와 차를 넘기시면 됩니다.'],
  ['당일 이전 완료', '차를 판 뒤 가장 신경 쓰이는 것이 명의입니다. 매입한 날 이전등록까지 마치고 결과를 알려 드립니다. 수출로 나가는 차는 말소등록으로 마무리합니다.'],
];
const FLOW: [string, string][] = [
  ['전화·카카오톡 문의', '차종과 연식, 주행거리, 차가 있는 곳을 알려 주시면 대략의 범위와 방문 가능한 시간을 말씀드립니다.'],
  ['방문 견적', '약속한 시간에 차가 있는 곳으로 가서 외관과 실내, 시동 상태를 확인하고 금액을 말씀드립니다.'],
  ['현장 대금 지급', '금액에 동의하시면 그 자리에서 대금을 드립니다. 양도증명서에 날짜와 금액을 적고 서명합니다.'],
  ['명의 이전 또는 말소', '국내 매입은 당일 이전등록, 수출은 말소등록으로 마무리하고 끝나면 결과를 알려 드립니다.'],
];
// 다섯째 칸: 메인에만 쓰는 말하듯 쓴 설명(사용자 2026-12-28 — '~하는 일' 꼴 설명이 AI 같다). 키워드 페이지의 SVC.one 은 그대로.
const TILES: [string, string, string, string, string][] = [
  ['매입', 'tile-a', BOARDS[1].path, '지역별 중고차매입 보기', '타던 차는 계신 곳으로 가서 보고 그 자리에서 견적을 말씀드립니다. 금액이 맞으면 그날 매입하고 명의 이전까지 끝냅니다.'],
  ['수출', 'tile-b', BOARDS[2].path, '지역별 중고차수출 보기', '국내에서 팔기 어려운 차는 수출 견적으로 따로 봐 드립니다. 매입한 뒤 말소등록까지 저희가 마무리합니다.'],
  ['시세·견적', 'tile-c', GUIDE_PATH, '견적 받는 순서 보기', '내 차를 지금 팔면 얼마쯤 나올지 궁금하실 때 전화 주세요. 통화로 범위를 말씀드리고, 금액은 차를 본 뒤에 알려 드립니다.'],
  ['매매', 'tile-d', FAQ_PATH, '서류·이전 질문 보기', '명의 이전이나 서류, 압류·저당처럼 차를 정리하다 막히는 부분은 전화로 먼저 물어보셔도 됩니다.'],
];
// 메인 지역 묶음(사용자 2026-12-28): 경기도·충청도(충남+충북)·인천. 셋째 칸은 목록에 꼭 보일 시 이름.
const AREAS: [string, string[], string[]][] = [
  ['경기도', ['경기'], ['수원', '안양', '고양']],
  ['충청도', ['충남', '충북'], ['천안', '예산', '홍성', '보령', '청주', '세종', '대전']],
  ['인천', ['인천'], []],
];
const FAQS = ['매입', '수출', '시세·견적', '매매'].flatMap((k) => SVC[k].qa.slice(0, 2));

const V_MAIN = 'wPCaNd3WsNc';
const V_SHORT = ['oDb4azHAc3k', 'iGD_9JVo7e8', 'cJwAuFJ0FBw']; // 쇼츠(세로)
// 서류 표 — 서류 이름과 조건은 components/Common.tsx 의 DOCS 와 같고 말투만 풀어 썼다
const DOCS_HEAD = ['어떤 경우인가요', '챙겨 오실 것', '알아 두시면 좋아요'];
const DOCS_HOME: [string, string, string][] = [
  ['그냥 파실 때(명의 이전)', '자동차등록증 · 신분증 · 자동차 매도용 인감증명서(또는 본인서명사실확인서)', '이전등록신청서와 자동차양도증명서는 만나서 같이 쓰면 됩니다.'],
  ['수출로 보내실 때(말소등록)', '자동차등록증 · 신분증 · 등록번호판 · 인감증명서', '번호판은 떼지 말고 차에 달린 채로 주세요.'],
  ['공동명의이거나 대신 나오실 때', '명의자 모두의 서류, 나오지 못하는 분의 위임장과 인감증명서', '사정마다 달라서 전화 주시면 먼저 확인해 드릴게요.'],
  ['압류·저당이 남아 있을 때', '자동차등록원부(갑부 압류 · 을부 저당) 조회', '남아 있으면 이전·말소가 안 돼서 먼저 정리하셔야 해요.'],
];
// 전화로 알려 주실 것 — 히어로 바로 아래 반듯한 한 줄
const Prep = () => <dl className="hprep"><dt>전화로 알려 주실 것</dt>{PREP.map((x) => <dd key={x[0]}><IconCheck />{x[0]}</dd>)}</dl>;

export default function HomeMain({ variant = 'a' }: { variant?: 'a' | 'b' }) {
  const top = [...OPEN_PAGES].sort((a, b) => b.vol - a.vol).slice(0, 30);
  return (
    <main>
      <JsonLd data={[faqJsonLd(FAQS), itemListJsonLd(top.map((p) => ({ name: p.kw, path: pageEncodedPath(p) })))]} />
      {variant === 'a' ? (
        <section className="hero hero-a">
          <div className="wrap hero-in">
            <div className="hero-t">
              <span className="eyebrow">{REGIONS} · 전국 출장 상담</span>
              <h1><small>중고차 매입·수출</small>최고 견적, <em>당일 매입</em><br />배감독이 보러 갑니다</h1>
              <div className="hero-lead">차 있는 곳으로 가서 상태를 보고, 그 자리에서 견적을 말씀드립니다.</div>
              <div className="hero-b">
                <a className="btn btn-y" href={tel}><IconPhone />{CONTACT.phone}</a>
                <a className="btn btn-w" href={KAKAO} target="_blank" rel="noopener noreferrer">카카오톡 1:1 상담</a>
              </div>
            </div>
            <figure className="hp">
              <img src="/img/owner-cut.webp" alt={`${BRAND} 대표 배순식`} width={800} height={896} fetchPriority="high" />
              <figcaption><b>대표 배순식</b><small>유튜브 배감독TV(중고차감독)</small></figcaption>
            </figure>
          </div>
          <div className="wrap"><Prep /></div>
        </section>
      ) : (
        <section className="hero-l">
          <div className="wrap hero-in">
            <div className="hero-t">
              <span className="eyebrow">{REGIONS} · 전국 출장 상담</span>
              <h1>중고차 매입·수출,<br />파는 날 <em>세 가지를 한 번에</em> 끝냅니다</h1>
              <ol className="hl3">{THREE.map(([h, t], i) => <li key={h}><i className="sf">{`0${i + 1}`}</i><div><b>{h}</b><span>{t.split('. ')[0]}.</span></div></li>)}</ol>
              <div className="hero-b">
                <a className="btn btn-p" href={tel}><IconPhone />{CONTACT.phone}</a>
                <a className="btn btn-line" href={KAKAO} target="_blank" rel="noopener noreferrer">카카오톡 1:1 상담</a>
              </div>
            </div>
            <figure className="hl-p"><img src="/img/cover.webp" alt={`${BRAND} 대표 배순식 — 중고차를 알려주마! 배감독TV`} width={900} height={1200} fetchPriority="high" /></figure>
          </div>
          <div className="wrap"><Prep /></div>
        </section>
      )}

      {variant === 'a' && <section className="sec">
        <div className="wrap">
          <div className="sec-h"><div><Lb>Same day</Lb><h2 className="h2">견적·대금·이전,<br />세 가지를 하루에 끝냅니다</h2></div><div className="sec-d">견적 따로, 대금 따로, 이전 따로 기다리지 않도록 순서를 하루에 묶었습니다.</div></div>
          <div className="keepw">
            <figure className="keep-p"><img src="/img/cover.webp" alt={`${BRAND} 대표 배순식 — 중고차를 알려주마! 배감독TV`} width={900} height={1200} loading="lazy" /></figure>
            <ol className="keep">
              {THREE.map(([h, t]) => <li key={h}><h3>{h}</h3><div className="t">{t}</div></li>)}
            </ol>
          </div>
        </div>
      </section>}

      {/* 표창 — 표창장에 적힌 말만 쓴다(FACTS.md). AWARD_V=b 는 시안 비교용 */}
      {variant === 'a' && <section className={`awd awd-${process.env.AWARD_V === 'b' ? 'b' : 'a'}`}>
        <div className="wrap awd-g">
          <h2 className="awd-h">국토교통부장관 표창</h2>
          <img className="awd-img" src="/img/award-full.webp" alt={`${BRAND} 대표 배순식 국토교통부장관 표창장과 케이스 (2016년 11월 14일, 제30회 육운의 날)`} width={1618} height={1078} loading="lazy" />
          <div className="awd-t">
            <blockquote>귀하는 평소 맡은바 직무에 정려하여 왔으며, 특히 국토교통업무발전에 기여한 공이 크므로 제30회 육운의 날을 맞이하여 이에 표창합니다.</blockquote>
            <dl>
              <div><dt>받은 사람</dt><dd>대표 배순식</dd></div>
              <div><dt>받은 날</dt><dd>2016년 11월 14일</dd></div>
              <div><dt>행사</dt><dd>제30회 육운의 날</dd></div>
            </dl>
          </div>
        </div>
      </section>}

      <section className="sec sec-a">
        <div className="wrap">
          <div className="sec-h"><div><Lb>What we do</Lb><h2 className="h2">이럴 때 전화 주세요</h2></div></div>
          <div className="jobs">
            {TILES.map(([k, , href, go, say], i) => {
              const kw = top.find((p) => p.service === k);
              return (
                <div key={k} className="job" data-reveal>
                  <h3><i className="sf" aria-hidden="true">{`0${i + 1}`}</i>{SVC[k].name}</h3>
                  <div className="t">{say}</div>
                  <ul>{SVC[k].gear.split(' · ').map((x) => <li key={x}><IconCheck />{x}</li>)}</ul>
                  <div className="ls">
                    <a className="btn btn-p" href={href}>{go}<IconArrow /></a>
                    {kw && <a className="tlink" href={pageEncodedPath(kw)}>{kw.kw}</a>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec sec-b">
        <div className="wrap">
          <div className="sec-h"><div><Lb>How it works</Lb><h2 className="h2">전화 한 통이면<br />나머지는 저희가 합니다</h2></div><a className="more" href={GUIDE_PATH}>이용 안내 전체 보기<IconArrow /></a></div>
          <ol className="flow">{FLOW.map(([h, t], i) => <li key={h} data-reveal><i className="sf">{`0${i + 1}`}</i><h3>{h}</h3><div className="t">{t}</div></li>)}</ol>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-h"><div><Lb>Documents</Lb><h2 className="h2">중고차 판매 시 알아두세요!</h2></div></div>
          <div data-reveal><DocsTable head={DOCS_HEAD} rows={DOCS_HOME} /></div>
          <div className="note">헷갈리시면 전화 주세요. {PREP.map((x) => x[0]).join(', ')}만 알려 주시면 필요한 서류를 짚어 드립니다. 세부 서류는 관할 차량등록 창구의 안내를 따릅니다.</div>
        </div>
      </section>

      <section className="sec sec-a">
        <div className="wrap">
          <div className="sec-h"><div><Lb>On YouTube</Lb><h2 className="h2">전화하기 전에,<br />영상으로 먼저 만나 보세요</h2></div><a className="more" href="/videos/">영상 더 보기<IconArrow /></a></div>
          <div className="vwrap">
            <div className="vmain" data-reveal>
              <Video id={V_MAIN} title={VIDEO_NAME[V_MAIN]} />
              <a className="vmore" href={YOUTUBE} target="_blank" rel="noopener noreferrer"><span className="sf">YouTube</span><b>유튜브 배감독TV(중고차감독)</b><em>채널 구경하기<IconArrow /></em></a>
            </div>
            {V_SHORT.map((id) => <div key={id} data-reveal><Video id={id} title={VIDEO_NAME[id]} tall /></div>)}
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap">
          <div className="sec-h"><div><Lb>Areas</Lb><h2 className="h2">우리 동네도 오나요?<br />지역부터 골라 보세요</h2></div></div>
          <div className="boards">
            {[1, 2].map((no) => (
              <div className="board" key={no} data-reveal>
                <div className="board-h"><h3>{BOARDS[no].name}</h3><a className="more" href={BOARDS[no].path}>목록 전체 보기<IconArrow /></a></div>
                <div className="areas">
                  {AREAS.map(([name, sidos, add]) => {
                    const open = sidos.flatMap((s) => openCities(no, s).filter((c) => c !== s));
                    const head = sidos.find((s) => openCities(no, s).length);
                    // 구로 나뉜 시(고양 덕양 등)는 시 이름 하나로 묶고, 아직 열지 않은 곳은 링크 없이 이름만 보인다
                    const chips: [string, string?][] = [
                      ...open.filter((c) => !add.some((a) => c.startsWith(a + ' '))).map((c): [string, string] => [c, cityEncodedPath(no, c)]),
                      ...add.filter((a) => !open.includes(a)).map((a): [string, string?] => { const c = open.find((x) => x.startsWith(a + ' ')); return [a, c && cityEncodedPath(no, c)]; }),
                    ];
                    return (
                      <div className="area-r" key={name}>
                        <h4>{head ? <a href={cityEncodedPath(no, head)}>{name}</a> : name}</h4>
                        <div className="links">{(chips.length ? chips : [[name, head && cityEncodedPath(no, head)] as [string, string?]]).map(([c, h]) => <a key={c} href={h}>{c}</a>)}</div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sec sec-b">
        <div className="wrap">
          <div className="sec-h"><div><Lb>By region</Lb><h2 className="h2">지역별 중고차 매입·수출,<br />바로 찾아보기</h2></div></div>
          <div className="links kw">{top.map((p) => <a key={p.slug} href={pageEncodedPath(p)}>{p.kw}<i>{p.sido}</i></a>)}</div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap faqw">
          <div>
            <Lb>FAQ</Lb>
            <h2 className="h2">전화하기 전에<br />궁금한 것들</h2>
            <a className="more" href={FAQ_PATH}>질문 전체 보기<IconArrow /></a>
            <div className="note">사업자 상호로 찾으셨다면 <a href={EXTRA_PATH}>{EXTRA_KW}</a> 안내를, 채널이 궁금하시면 <a href={YOUTUBE} target="_blank" rel="noopener noreferrer">유튜브 배감독TV(중고차감독)</a>를 보세요.</div>
          </div>
          <div className="faq">{FAQS.map((f, i) => <details key={f.q} open={i === 0}><summary>{f.q}</summary><div className="a">{f.a}</div></details>)}</div>
        </div>
      </section>
      <Cta />
    </main>
  );
}
