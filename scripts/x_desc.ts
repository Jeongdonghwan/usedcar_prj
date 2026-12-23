// 전 쪽 description 점검: 45~80자, 같은 낱말 덩이(4자 이상 어절 2개 연속) 두 번 금지
import { ALL_PAGES } from '../lib/data';
import { ray } from '../lib/compose';
let bad = 0, min = 99, max = 0;
for (const p of ALL_PAGES) {
  const d = ray(p).description, w = d.replace(/[.,—·]/g, ' ').split(/\s+/).filter((x) => x.length >= 2 && !/^\d/.test(x) && x !== '전화');
  const rep = w.find((x, i) => x !== p.kw && !p.kw.includes(x) && w.indexOf(x) !== i);
  min = Math.min(min, d.length); max = Math.max(max, d.length);
  if (d.length < 45 || d.length > 80 || rep) { if (bad++ < 8) console.log(d.length, rep ?? '', d); }
}
console.log(`description ${min}~${max}자, 미달 ${bad}`);
