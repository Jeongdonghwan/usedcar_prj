import { NAV } from '../components/Common';

export const metadata = { title: '페이지를 찾을 수 없습니다', robots: { index: false } };
export default function NotFound() {
  return (
    <main>
      <div className="ph"><div className="wrap"><h1>페이지를 찾을 수 없습니다</h1><div className="ph-lead">주소가 바뀌었거나 아직 열리지 않은 페이지입니다. 아래 메뉴에서 찾아보세요.</div></div></div>
      <div className="wrap hub"><div className="links">{[['홈', '/'], ...NAV].map(([n, h]) => <a key={h} href={h}>{n}</a>)}</div></div>
    </main>
  );
}
