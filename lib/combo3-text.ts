// 새 조합기(lib/combo3.ts)의 글감 1 — 차를 파는 쪽 주제(매입·시세·견적·매매)와 낱말별 주제.
// 쓰는 법: 문장은 모두 합니다체로 적는다(해요체는 combo3.ts 가 끝맺음을 바꾼다 — '~주세요' 같은 요 끝맺음을 여기 쓰지 않는다).
//   [가|나|다] = 쪽마다 하나를 고르는 자리, ' || ' = 통문장을 여러 벌로 두는 자리(한 벌마다 [가|나] 자리를 따로 둔다), 문장 자리 끝의 '+' = 다음 문장과 '~고'로 이어 붙여도 되는 자리.
//   주제는 lib/combo3-t1~t4.ts(파는 쪽) · combo3-tx.ts(수출)에 있다.
// 사실 근거: FACTS.md 만. 금액·%·건수·경력·'현금'·'당일'·승인·금리 약속을 쓰지 않는다. 숫자 뒤에 '원·대·건'이 오지 않게 한다('자동차365 원부' 금지).
export interface Topic {
  id: string; g: string; w?: string[];          // g: B 매입 · X 수출 · S 시세·견적 · T 매매,  w: 이 낱말 쪽에만
  q: [string, string][];                        // 제목의 [질문, 답] — 물음표 없이, 지역 이름 없이
  ans: string;                                  // 첫 문장 답(lead·desc)
  h: [string, string];                          // 절 제목 [서술형, 질문형]
  s: string[];                                  // 절 본문 문장
  fq: string; fa: string[];                     // 맨 아래 질문 꼴(이 주제가 절로 안 들어간 쪽에서 쓴다)
}
export const TOPICS: Topic[] = [];
export const T = (id: string, g: string, q: [string, string][], ans: string, h: [string, string], s: string[], fq: string, fa: string[], w?: string[]) => { TOPICS.push({ id, g, q, ans, h, s, fq, fa, w }); };

// 글감 점검(주제 파일을 고친 뒤): npx tsx -e "import('./lib/combo3-t1.ts').then(()=>import('./lib/combo3-text.ts')).then(m=>m.lint())"
const LBAN = /현금|가르는|갈립니다|갈리는|좌우합니다|최고|(?<![사참])고가|비싸게|더 받|웃돈|높은 (값|가격|금액)|최저|1위|전문가|완벽|100%|24시|베테랑|후기|보증(?!금)|환불|승인(률| 가능|됩니다|해)|금리|무조건|전액|\d[\d,]*\s*(원|만원|만 원|%|건|대|년 경력|분 ?안|시간 ?안)|\d{2,4}-\d{3,4}|당일|그날|확인 필요|경우가 많|분이 많|["“”]/;
export const altsOf = (tpl: string) => tpl.replace(/\+$/, '').split(/\s*\|\|\s*/);
export const varCount = (alt: string): number => { let v = 1; for (const m of alt.matchAll(/\[([^\[\]]*)\]/g)) v *= m[1].split('|').length; return v; };
export function lint() {
  const e: string[] = [];
  for (const t of TOPICS) {
    const low = t.w?.includes('저신용중고차');
    const chk = (where: string, tpl: string, minLen = 0, maxLen = 999) => {
      const alts = altsOf(tpl); let V = 0; for (const x of alts) V += varCount(x);
      if (alts.length < 3) e.push(`${t.id} ${where}: 통문장 ${alts.length}벌(3벌 이상)`);
      if (V < 24) e.push(`${t.id} ${where}: 변형 ${V}가지(24 이상)`);
      alts.forEach((a, i) => {
        const w = `${t.id} ${where}(${i + 1})`;
        if (!/니다\]?\.$/.test(a)) e.push(`${w}: '~니다.'로 끝나지 않음 …${a.slice(-12)}`);
        if (/[요죠]\.|\?/.test(a)) e.push(`${w}: 요·죠 끝맺음이나 물음표`);
        if ((a.match(/\[/g) || []).length !== (a.match(/\]/g) || []).length || /\[[^\]]*\[/.test(a) || /\[[^\]|]*\]/.test(a) || /\|\]|\[\|/.test(a)) e.push(`${w}: 대괄호 꼴(겹침·한 가지뿐·빈 칸)`);
        const m = a.match(LBAN); if (m && !(low && /저신용|할부/.test(m[0]))) e.push(`${w}: 금지 표현 "${m[0]}"`);
        if (!low && /저신용|신용회복|파산|할부 ?구입/.test(a)) e.push(`${w}: 저신용 낱말`);
        const plain = a.replace(/\[([^\[\]|]*)\|[^\[\]]*\]/g, '$1');
        if (plain.length < minLen || plain.length > maxLen) e.push(`${w}: 길이 ${plain.length}(${minLen}~${maxLen})`);
        if ((plain.match(/니다\./g) || []).length !== 1) e.push(`${w}: 한 벌에 문장이 하나가 아님`);
      });
    };
    if (t.q.length < 5) e.push(`${t.id} q: ${t.q.length}쌍(5쌍 이상)`);
    t.q.forEach(([q, a]) => { const s = `${q}? ${a}`; if (s.length > 26) e.push(`${t.id} q: 26자 초과 "${s}"(${s.length})`); if (/[?.]|니다|요$/.test(q + a)) e.push(`${t.id} q: 물음표·마침표·높임 끝맺음 "${s}"`); const m = s.match(LBAN); if (m) e.push(`${t.id} q: 금지 표현 "${m[0]}"`); if (!/다$/.test(a)) e.push(`${t.id} q: 답이 '~다'로 끝나지 않음 "${q}? ${a}"`); });
    if (new Set(t.q.map(([q]) => q)).size !== t.q.length) e.push(`${t.id} q: 같은 질문 두 번`);
    if (t.q.filter(([q, a]) => q.length + a.length + 2 <= 21).length < 3) e.push(`${t.id} q: 21자 이하 쌍이 3개 미만`);
    chk('ans', t.ans, 36, 60);
    if (t.s.length < 5 || t.s.length > 6) e.push(`${t.id} s: 문장 자리 ${t.s.length}개(5~6)`);
    t.s.forEach((x, i) => { chk(`s[${i}]`, x, 12, 80); if (i === t.s.length - 1 && x.endsWith('+')) e.push(`${t.id} s 마지막 자리에 +`); });
    if (t.fa.length !== 3) e.push(`${t.id} fa: 문장 자리 ${t.fa.length}개(3)`);
    t.fa.forEach((x, i) => chk(`fa[${i}]`, x, i ? 12 : 16, 80));
  }
  console.log(`주제 ${TOPICS.length}개 · 걸린 것 ${e.length}건`); for (const x of e) console.log(' -', x);
}
