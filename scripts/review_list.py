"""커밋 안 된 글 파일(content/pages) 가운데 그 지역 것만 scripts/_review_<지역>.txt 로 — python -I scripts/review_list.py <지역 키>"""
import json, subprocess, sys
from pathlib import Path
ROOT = Path(__file__).resolve().parent.parent
sys.stdout.reconfigure(encoding='utf-8')
city = {p['slug'].split('/')[-1]: p['city'] for p in json.load(open(ROOT / 'data/site-pages.json', encoding='utf-8'))['pages']}
new = subprocess.run(['git', '-c', 'core.quotepath=false', 'ls-files', '--others', '--exclude-standard', 'content/pages'], cwd=ROOT, capture_output=True).stdout.decode('utf-8').split('\n')
out = [f for f in new if f and city.get(Path(f).stem) == sys.argv[1]]
(ROOT / f'scripts/_review_{sys.argv[1]}.txt').write_text('\n'.join(out) + '\n', encoding='utf-8')
print(sys.argv[1], len(out))
