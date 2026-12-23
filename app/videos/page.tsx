// 영상 모음 — 유튜브 채널 배감독TV(중고차감독)의 영상 8개. 제목은 채널에 올라온 그대로, 영상 내용은 짐작해 적지 않는다.
import type { Metadata } from 'next';
import { JsonLd, Crumbs, Cta, IconArrow } from '../../components/Common';
import Video from '../../components/Video';
import { BRAND, YOUTUBE, SITE_URL, shareMeta, videoLabel, VIDEO_NAME } from '../../lib/site';
import { breadcrumbJsonLd } from '../../lib/jsonld';
import videos from '../../data/videos.json';

const T = `중고차매입·중고차수출 영상 모음, 유튜브 배감독TV(중고차감독)`;
const D = `${BRAND}가 운영하는 유튜브 채널 배감독TV(중고차감독)의 중고차매입·중고차수출 영상 ${videos.length}편을 모았습니다. 누르면 이 자리에서 재생됩니다.`;
export const metadata: Metadata = {
  title: T, description: D, alternates: { canonical: '/videos/' },
  ...shareMeta('videos', `영상 모음 - ${BRAND}`, { title: T, description: D, url: `${SITE_URL}/videos/` }),
};

const THUMB = [0, 2, 4, 5]; // 썸네일 그림에 사이트가 다루지 않는 낱말이 없는 영상만 그림을 보인다

export default function Videos() {
  const crumbs = [{ name: '홈', path: '/' }, { name: '영상', path: '/videos/' }];
  return (
    <main>
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <div className="ph"><div className="wrap">
        <Crumbs items={crumbs} />
        <h1>영상 모음 <span className="hero-sub">유튜브 배감독TV(중고차감독)</span></h1>
        <div className="ph-lead">채널에 올린 영상 {videos.length}편입니다. 썸네일을 누르면 이 자리에서 재생됩니다.</div>
        <div className="ph-b"><a className="btn btn-y" href={YOUTUBE} target="_blank" rel="noopener noreferrer">유튜브 채널로 가기<IconArrow /></a></div>
      </div></div>
      <div className="wrap hub">
        <h2>영상 {videos.length}편</h2>
        <div className="vids vids-all">{videos.map((v, i) => <Video key={v.id} id={v.id} title={VIDEO_NAME[v.id] ?? videoLabel(v.title, i + 1)} thumb={THUMB.includes(i)} />)}</div>
      </div>
      <Cta />
    </main>
  );
}
