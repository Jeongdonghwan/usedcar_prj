// 새로 쓴 글의 한 절: 줄바꿈 = 문단, '1. '·'- ' = 목록, '|' = 표(첫 줄이 머리),
// [글자](키워드) = 그 키워드 쪽이 열려 있을 때만 링크(안 열렸으면 글자만 — 404 방지)
import { OPEN_PAGES, pageEncodedPath } from '../lib/data';

const open = new Map(OPEN_PAGES.map((p) => [p.kw, pageEncodedPath(p)]));
export const plain = (t: string) => t.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
const Inline = ({ t }: { t: string }) => (
  <>{t.split(/(\[[^\]]+\]\([^)]+\))/g).map((x, i) => {
    const m = x.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    return !m ? x : open.has(m[2]) ? <a key={i} href={open.get(m[2])}>{m[1]}</a> : m[1];
  })}</>
);
const kind = (l: string) => (l.startsWith('|') ? 't' : /^\d+\.\s/.test(l) ? 'o' : l.startsWith('- ') ? 'u' : 'p');
const cells = (l: string) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
const item = (l: string) => l.replace(/^(\d+\.|-)\s+/, '');

export function Rich({ text }: { text: string }) {
  const L = text.split('\n').map((l) => l.trim()).filter((l) => l && !/^\|[\s:|-]+\|$/.test(l));
  const out: JSX.Element[] = [];
  for (let i = 0, j = 0; i < L.length; i = j) {
    const k = kind(L[i]);
    for (j = i + 1; k !== 'p' && j < L.length && kind(L[j]) === k;) j++;
    const g = L.slice(i, j);
    if (k === 'p') out.push(<p key={i}><Inline t={g[0]} /></p>);
    else if (k === 't') out.push(<div key={i} className="t-table"><table><thead><tr>{cells(g[0]).map((c) => <th key={c}>{c}</th>)}</tr></thead><tbody>{g.slice(1).map((r, n) => <tr key={n}>{cells(r).map((c, m) => <td key={m}><Inline t={c} /></td>)}</tr>)}</tbody></table></div>);
    else { const li = g.map((x, n) => <li key={n}><Inline t={item(x)} /></li>); out.push(k === 'o' ? <ol key={i}>{li}</ol> : <ul key={i}>{li}</ul>); }
  }
  return <>{out}</>;
}
