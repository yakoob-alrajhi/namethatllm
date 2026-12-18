"""Serve the judges page and the live predictor.

    python serve.py            # http://127.0.0.1:8000
    python serve.py 8080       # other port
"""
import json
import mimetypes
import sys
import time
import traceback
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from model import Demo

HERE = Path(__file__).resolve().parent
MAX_PASSAGES, MAX_CHARS = 40, 8000


class Handler(SimpleHTTPRequestHandler):
    demo = None

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(HERE), **kwargs)

    def log_message(self, fmt, *args):
        pass

    def send_json(self, payload, status=200):
        body = json.dumps(payload).encode()
        self.send_response(status)
        self.send_header('Content-Type', 'application/json; charset=utf-8')
        self.send_header('Content-Length', str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_GET(self):
        if self.path.split('?')[0] == '/api/meta':
            return self.send_json(self.demo.meta)
        return super().do_GET()

    def do_POST(self):
        if self.path.split('?')[0] != '/api/predict':
            return self.send_json({'error': 'not found'}, 404)
        try:
            length = int(self.headers.get('Content-Length', 0))
            if length > 400_000:
                return self.send_json({'error': 'payload too large'}, 413)
            body = json.loads(self.rfile.read(length) or b'{}')
            texts = [t.strip() for t in body.get('texts', []) if isinstance(t, str) and t.strip()]
            if not texts:
                return self.send_json({'error': 'Paste at least one nonempty passage.'}, 400)
            if len(texts) > MAX_PASSAGES:
                return self.send_json({'error': f'At most {MAX_PASSAGES} passages per request.'}, 400)
            if any(len(t) > MAX_CHARS for t in texts):
                return self.send_json({'error': f'Keep each passage under {MAX_CHARS} characters.'}, 400)
            started = time.perf_counter()
            out = self.demo.predict(texts, assignment=body.get('assignment'))
            out['seconds'] = round(time.perf_counter() - started, 3)
            return self.send_json(out)
        except json.JSONDecodeError:
            return self.send_json({'error': 'Body must be JSON.'}, 400)
        except Exception:
            traceback.print_exc()
            return self.send_json({'error': 'Prediction failed, see server log.'}, 500)


def main():
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8000
    print('Loading the saved Stage 4 model...', flush=True)
    started = time.perf_counter()
    Handler.demo = Demo()
    print(f'Ready in {time.perf_counter() - started:.1f}s | fingerprint encoders load '
          f'on first prediction: {", ".join(Handler.demo.meta["fingerprint_models"])}', flush=True)
    server = ThreadingHTTPServer(('127.0.0.1', port), Handler)
    print(f'Open http://127.0.0.1:{port}', flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print('stopped')


if __name__ == '__main__':
    mimetypes.add_type('application/javascript', '.js')
    main()
