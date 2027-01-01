# Para volver a pintar los carteles y cuadros: python scripts/horno.py .  y abrir http://127.0.0.1:8772/horno.html
import http.server, functools, os, re, sys
RAIZ = sys.argv[1]
class H(http.server.SimpleHTTPRequestHandler):
    extensions_map = {**http.server.SimpleHTTPRequestHandler.extensions_map, '.js': 'text/javascript', '.webp': 'image/webp'}
    def do_POST(self):
        m = re.fullmatch(r'/guardar/((cartel|pintura)-\d+\.webp)', self.path)
        if not m: return self.send_error(404)
        os.makedirs(os.path.join(RAIZ, 'src', 'arte'), exist_ok=True)
        with open(os.path.join(RAIZ, 'src', 'arte', m[1]), 'wb') as f: f.write(self.rfile.read(int(self.headers['Content-Length'])))
        self.send_response(204); self.end_headers()
    def end_headers(self):
        self.send_header('Cache-Control', 'no-store'); super().end_headers()
    def log_message(self, *a): pass
http.server.ThreadingHTTPServer(('127.0.0.1', 8772), functools.partial(H, directory=RAIZ)).serve_forever()
