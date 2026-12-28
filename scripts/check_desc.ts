// 5,500쪽 description 을 합쳐서 잰다: 같은 문장·전화번호·업종 말·지역·길이(45~80자).
// 글 파일이 있으면 그 desc(날짜가 없어 아직 안 열린 글도), 없으면 조합기 값.
import fs from 'fs';
import { ALL_PAGES, writtenFile } from '../lib/data';
import { ray } from '../lib/compose';
const seen = new Map<string, string>(); const n = { 쪽: 0, 같은문장: 0, 전화: 0, 업종말없음: 0, 지역없음: 0, 길이밖: 0, '72자미만': 0 };
const show: string[] = [];
for (const p of ALL_PAGES) {
  const f = writtenFile(p);
  const d: string = (fs.existsSync(f) && JSON.parse(fs.readFileSync(f, 'utf8')).desc) || ray(p).description;
  const bad: string[] = [];
  if (seen.has(d)) bad.push('같은문장'); else seen.set(d, p.slug);
  if (/\d{2,4}-\d{3,4}/.test(d)) bad.push('전화');
  if (!/중고차|내차|수출|매입|폐차|차량/.test(d)) bad.push('업종말없음');
  const place = [p.city, p.slug.split('-')[0], p.sido].filter(Boolean).flatMap((x: string) => x.split(' '));
  if (!place.some((x) => d.includes(x))) bad.push('지역없음');
  if (d.length < 45 || d.length > 80) bad.push('길이밖');
  if (d.length < 72) n['72자미만']++;
  n.쪽++; for (const b of bad) (n as any)[b]++;
  if (bad.length && show.length < 10) show.push(`${bad.join(',')} | ${p.slug} | ${d}`);
}
console.log(JSON.stringify(n), `종 ${seen.size}`); show.forEach((s) => console.log(s));
if (n.같은문장 || n.전화 || n.업종말없음 || n.지역없음 || n.길이밖) process.exit(1);
