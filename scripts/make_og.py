"""페이지별 og 이미지(1200x630 JPEG) → public/og/<key>.jpg  (home, board-1·2, guide, faq, about, videos, extra, hub-<목록>-<지역>, <키워드>, qna-<질문>)
   python -I scripts/make_og.py           # 없는 것만 생성
   python -I scripts/make_og.py --force   # 전부 다시
배경 = 짙은 바탕 + 노란 사선 면(사진 없음), 글자 = 굵은 한글 키워드.
키워드 페이지는 열린 묶음(OPEN_WAVE, 없으면 data/drip.json 으로 계산)만 만든다. Q&A(content/qna)는 공개일이 지난 것만.
네이버는 og 이미지를 가운데 정사각형으로 잘라 보여 주므로 글자는 가운데 630px 안쪽에 둔다.
"""
import datetime, json, os, re, sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'public' / 'og'
W, H = 1200, 630
SAFE_L, SAFE_W = 300, 600  # 가운데 정사각형(285~915) 안쪽
BRAND, PHONE = '배감독 중고차', '010-8973-4900'  # lib/site.ts 와 맞출 것
NAVY, ACCENT = (17, 19, 21), (255, 210, 31)  # globals.css --ink · --y
# 윈도우는 맑은 고딕, 리눅스(예약 작업)는 Noto CJK — fonts-noto-cjk 패키지
_FONTS = [(r'C:\Windows\Fonts\malgunbd.ttf', r'C:\Windows\Fonts\malgun.ttf'),
          ('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', '/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc'),
          ('/usr/share/fonts/google-noto-cjk/NotoSansCJK-Bold.ttc', '/usr/share/fonts/google-noto-cjk/NotoSansCJK-Regular.ttc')]
BOLD, REG = next((f for f in _FONTS if Path(f[0]).exists()), _FONTS[0])


def _base():   # 배경 — 사진 없이 짙은 바탕 + 노란 사선 면(globals.css 히어로와 같은 꼴)
    im = Image.new('RGB', (W, H), NAVY)
    d = ImageDraw.Draw(im)
    d.polygon([(1010, 0), (W, 0), (W, H), (930, H)], fill=ACCENT)
    d.rectangle((0, H - 10, W, H), fill=ACCENT)
    return im


BASE = _base()


def wrap(d, text, font, maxw):
    lines, cur = [], ''
    for w in text.split():
        t = (cur + ' ' + w).strip()
        if d.textlength(t, font=font) <= maxw:
            cur = t
        else:
            lines.append(cur); cur = w
    return lines + [cur] if cur else lines


def render(key, title, sub):
    im = BASE.copy()
    d = ImageDraw.Draw(im)
    size = 76
    while True:
        f = ImageFont.truetype(BOLD, size)
        lines = wrap(d, title, f, SAFE_W)
        if (len(lines) <= 3 and all(d.textlength(x, font=f) <= SAFE_W for x in lines)) or size <= 40:
            break
        size -= 4
    y = 300 - len(lines) * size * 0.62
    d.rectangle((SAFE_L, y - 34, SAFE_L + 70, y - 26), fill=ACCENT)
    for ln in lines:
        d.text((SAFE_L, y), ln, font=f, fill='white'); y += size * 1.2
    d.text((SAFE_L, y + 14), sub, font=ImageFont.truetype(REG, 28), fill=(214, 220, 226))
    d.text((SAFE_L, 540), f'{BRAND}  ·  {PHONE}', font=ImageFont.truetype(BOLD, 28), fill=ACCENT)
    im.save(OUT / f'{key}.jpg', 'JPEG', quality=72, optimize=True, progressive=True)


def qnas():  # content/qna/*.md ('_' 시작 = 비공개, 공개일이 빌드일보다 미래면 제외 — lib/qna.ts 와 같은 규칙) → [(slug, q)]
    today = os.environ.get('BUILD_DATE') or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).strftime('%Y-%m-%d')
    out = []
    for f in sorted((ROOT / 'content' / 'qna').glob('[!_]*.md')):
        head = f.read_text(encoding='utf-8').split('\n---', 1)[0]
        meta = dict(re.findall(r'^(\w+):\s*(.*?)\s*$', head, re.M))
        if meta.get('slug') and meta.get('q') and re.fullmatch(r'\d{4}-\d{2}-\d{2}', meta.get('date', '')) and meta['date'] <= today:
            out.append((meta['slug'], meta['q']))
    return out


def main():
    force = '--force' in sys.argv
    OUT.mkdir(parents=True, exist_ok=True)
    data = json.loads((ROOT / 'data' / 'site-pages.json').read_text(encoding='utf-8'))
    drip = json.loads((ROOT / 'data' / 'drip.json').read_text(encoding='utf-8'))
    wave = int(os.environ.get('OPEN_WAVE') or 0)
    if not wave:   # lib/site.ts OPEN_WAVE 와 같은 계산
        today = (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date()
        days = (today - datetime.date.fromisoformat(drip['launch'])).days
        wave = max(1, min(drip['maxWave'], days // drip['everyDays'] + 1))
    # 새로 쓴 글(data/written.json): 공개일이 된 쪽도 만든다 — lib/data.ts 와 같은 규칙
    bd = os.environ.get('BUILD_DATE') or (datetime.datetime.now(datetime.timezone.utc) + datetime.timedelta(hours=9)).date().isoformat()
    wopen = {x['slug'] for x in json.loads((ROOT / 'data' / 'written.json').read_text(encoding='utf-8'))['items'] if x['date'] and x['date'] <= bd}
    pages = [p for p in data['pages'] if p['wave'] <= wave or p['slug'].split('/')[-1] in wopen]
    sub = '무료 출장 견적 · 현장 대금 지급 · 당일 이전'
    name = {1: '중고차매입', 2: '중고차수출'}
    hubs = sorted({(p['board'], c) for p in pages for c in (p['city'], p['sido'])})
    jobs = [('home', '중고차 매입·수출 무료 출장 견적', '경기 · 충청 · 인천'),
            ('board-1', '지역별 중고차매입', sub), ('board-2', '지역별 중고차수출', '수출 견적 문의 · 방문 견적 · 말소 절차'),
            ('guide', '중고차 매입·수출 이용 안내', '출장 견적부터 명의 이전까지'), ('faq', '중고차 매입·수출 자주 묻는 질문', '서류 · 명의 이전 · 견적'),
            ('about', f'{BRAND} 소개', '중고차 매입 · 수출 · 견적 상담'), ('videos', '배감독TV 영상 모음', '유튜브 배감독TV(중고차감독)'),
            ('extra', '울동네모터스 중고차수출 판매 매입 상담', sub)]
    jobs += [(f"hub-{no}-{c.replace(' ', '-')}", f'{c} {name[no]}', sub) for no, c in hubs]
    jobs += [(p['slug'].split('/')[-1], p['kw'], sub) for p in pages]
    jobs += [(f'qna-{s}', t, '자주 묻는 질문') for s, t in qnas()]
    jobs = [j for j in jobs if force or not (OUT / f'{j[0]}.jpg').exists()]
    for i, (key, title, sub_) in enumerate(jobs, 1):
        render(key, title, sub_)
        if i % 200 == 0:
            print(i, '/', len(jobs))
    print('생성', len(jobs))


if __name__ == '__main__':
    main()
