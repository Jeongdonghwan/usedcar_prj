import type { MetadataRoute } from 'next';
import { SITE_URL, UPDATED } from '../lib/site';
import { BOARDS, GUIDE_PATH, FAQ_PATH, OPEN_PAGES, writtenDate, openCities, hubIndexed, cityEncodedPath, pageEncodedPath } from '../lib/data';
import { getQnas, qnaEncodedPath } from '../lib/qna';
import { EXTRA_PATH } from '../components/Common';

// 예전 주소 4개(목록 2·이용 안내·자주 묻는 질문)는 물음표 뒤까지 그대로 싣는다. /qna/ 목록은 싣지 않는다(대표 주소가 예전 주소).
const MOD = new Date(UPDATED);
const u = (path: string, priority: number, changeFrequency: 'weekly' | 'monthly' = 'weekly') => ({ url: `${SITE_URL}${path}`, lastModified: MOD, changeFrequency, priority });
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    u('/', 1), u(BOARDS[1].path, 0.9), u(BOARDS[2].path, 0.9), u(GUIDE_PATH, 0.9), u(FAQ_PATH, 0.9),
    u('/about/', 0.8, 'monthly'), u('/videos/', 0.8, 'monthly'), u(EXTRA_PATH, 0.8, 'monthly'),
    ...[1, 2].flatMap((no) => openCities(no).filter((c) => hubIndexed(no, c)).map((c) => u(cityEncodedPath(no, c), 0.8))),
    ...getQnas().map((x) => u(qnaEncodedPath(x), 0.7, 'monthly')),
    ...OPEN_PAGES.map((p) => ({ ...u(pageEncodedPath(p), 0.6, 'monthly'), lastModified: new Date(writtenDate(p) || UPDATED) })),
  ];
}
