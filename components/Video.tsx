'use client';
// 유튜브 영상 — 누르기 전에는 썸네일만, 누르면 youtube-nocookie 임베드를 부른다. 화면에는 유튜브 제목(해시태그·사이트가 다루지 않는 낱말 포함)을 그대로 쓰지 않고,
// 제목에 적힌 낱말 가운데 이 사이트가 하는 일(출장 견적 매입·수출)만 짧게 적는다. 영상 내용을 보고 쓴 설명이 아니다. 글귀는 lib/site.ts 의 videoLabel.
import { useState } from 'react';

// thumb=false 는 썸네일 대신 빈 면(사이트가 다루지 않는 낱말이 썸네일 그림에 든 영상)
export default function Video({ id, title, thumb = true, tall = false }: { id: string; title: string; thumb?: boolean; tall?: boolean }) {
  const [on, setOn] = useState(false);
  return (
    <figure className={tall ? 'vid vid-tall' : 'vid'}>
      <div className="vid-f">
        {on
          ? <iframe src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title} allow="accelerometer; autoplay; encrypted-media; picture-in-picture" allowFullScreen />
          : <button type="button" onClick={() => setOn(true)} aria-label={`영상 재생: ${title}`}>
              {thumb ? <img src={`https://i.ytimg.com/vi/${id}/${tall ? 'oardefault' : 'hq720'}.jpg`} alt={title} width={tall ? 720 : 1280} height={tall ? 1280 : 720} loading="lazy" /> : <span className="vid-n sf" aria-hidden="true">Baegamdok TV</span>}
              <span className="vid-p"><svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l11-6.5z" fill="currentColor" /></svg></span>
            </button>}
      </div>
      <figcaption><a href={`https://www.youtube.com/watch?v=${id}`} target="_blank" rel="noopener noreferrer">{title}</a></figcaption>
    </figure>
  );
}
