// out/rss.xml — 네이버 서치어드바이저 제출용. 질문 글 + 열린 키워드 페이지(검색수 큰 순), 합쳐 50편.
import { SITE_URL, SITE_NAME, REGIONS, UPDATED } from '../../lib/site';
import { OPEN_PAGES, pageEncodedPath, writtenDate } from '../../lib/data';
import { ray } from '../../lib/compose';
import { getQnas, qnaEncodedPath } from '../../lib/qna';

export const dynamic = 'force-static';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
// 최신 50편, description 에 본문 전체, pubDate 는 항목마다 다른 시각(site-launch RSS 표준). 시각은 목록 순서대로 1분씩 앞당긴다
const item = (title: string, path: string, body: string, date: string, i: number) => {
  const link = `${SITE_URL}${path}`;
  return `<item><title>${esc(title)}</title><link>${link}</link><description>${esc(body)}</description><pubDate>${new Date(Date.parse(`${date}T09:00:00+09:00`) - i * 60000).toUTCString()}</pubDate><guid isPermaLink="true">${link}</guid></item>`;
};
export function GET() {
  const qnas = getQnas().map((x) => ({ title: x.title, path: qnaEncodedPath(x), date: x.date,
    body: [x.answer, ...x.sections.flatMap((s) => [s.h, ...s.blocks.map((b) => (typeof b === 'string' ? b : b.items.join(' ')))])].join('\n') }));
  const kws = [...OPEN_PAGES].sort((a, b) => (writtenDate(b) || '').localeCompare(writtenDate(a) || '') || b.vol - a.vol).map((p) => { const r = ray(p); return { title: r.title, path: pageEncodedPath(p), date: writtenDate(p) || UPDATED,
    body: [r.lead, r.summary, ...r.sections.flatMap((s) => [s.h, s.p.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')]), ...r.faq.flatMap((f) => [f.q, f.a])].join('\n') }; });
  const items = [...kws.filter((x) => x.date !== UPDATED), ...qnas, ...kws.filter((x) => x.date === UPDATED)].slice(0, 50).map((x, i) => item(x.title, x.path, x.body, x.date, i));
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0"><channel><title>${esc(SITE_NAME)}</title><link>${SITE_URL}/</link><description>${esc(`${REGIONS} 중고차 매입·수출 지역별 상담과 자주 묻는 질문`)}</description><language>ko</language>
${items.join('\n')}
</channel></rss>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
}
