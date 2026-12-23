// 히어로 시안 B — 로컬에서 비교해 보는 용도. 색인·사이트맵에서 뺀다(확정되면 이 폴더를 지운다).
import type { Metadata } from 'next';
import HomeMain from '../../components/HomeMain';

export const metadata: Metadata = { title: '히어로 시안 B (비교용)', robots: { index: false, follow: false } };
export default function DraftB() { return <HomeMain variant="b" />; }
