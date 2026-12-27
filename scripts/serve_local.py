"""로컬에서 out/ 을 보는 작은 서버 — scripts/nginx-legacy.conf 와 같은 규칙(board_no 로 파일 고르기, 목록에 없는 값은 404).
  python -I scripts/serve_local.py [포트=4173] [폴더=out]
"""
import http.server, os, sys, urllib.parse

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 4173
ROOT = os.path.abspath(sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'out'))
BOARDS = {'/board/free/list.html': ('1', '2'), '/board/product/list.html': ('6',), '/board/faq/list.html': tuple(map(str, range(1, 1000)))}   # nginx-legacy.conf 와 같은 표


def pick(path, query):
    """주소 → 내보낼 파일 경로(없으면 None). 예전 목록 주소는 board_no 값으로 고른다."""
    if path in BOARDS:
        no = urllib.parse.parse_qs(query).get('board_no', [''])[0]
        return path[:-5] + f'-{no}.html' if no in BOARDS[path] else None
    return path


class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=ROOT, **k)

    def send_head(self):
        u = urllib.parse.urlsplit(self.path)
        p = pick(urllib.parse.unquote(u.path), u.query)
        f = p and os.path.join(ROOT, p.lstrip('/'))
        if f and os.path.isdir(f): f = os.path.join(f, 'index.html')   # 폴더 주소는 index.html(넘기지 않고 바로)
        if not f or not os.path.isfile(f):
            body = open(os.path.join(ROOT, '404.html'), 'rb').read() if os.path.isfile(os.path.join(ROOT, '404.html')) else b'404'
            self.send_response(404); self.send_header('Content-Type', 'text/html; charset=utf-8'); self.send_header('Content-Length', str(len(body))); self.end_headers()
            import io; return io.BytesIO(body)
        self.path = '/' + urllib.parse.quote(os.path.relpath(f, ROOT).replace(os.sep, '/'))
        return super().send_head()

    def log_message(self, *a): pass


if __name__ == '__main__':
    assert pick('/board/free/list.html', 'board_no=2') == '/board/free/list-2.html' and pick('/board/free/list.html', 'board_no=3') is None
    assert pick('/board/product/list.html', '') is None and pick('/shopinfo/guide.html', '') == '/shopinfo/guide.html'
    print(f'http://localhost:{PORT}/  ({ROOT})')
    http.server.ThreadingHTTPServer(('127.0.0.1', PORT), H).serve_forever()
