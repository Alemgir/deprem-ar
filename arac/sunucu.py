"""Kart derleme sunucusu (yalnızca geliştirme): .mind dosyasını assets/ içine kaydeder."""
import http.server, os, re
KOK = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k): super().__init__(*a, directory=KOK, **k)
    def do_POST(self):
        ad = os.path.basename(self.path)
        if not re.fullmatch(r'[\w-]+\.mind', ad): return self.send_error(400)
        veri = self.rfile.read(int(self.headers['Content-Length']))
        open(os.path.join(KOK, 'assets', ad), 'wb').write(veri)
        self.send_response(200); self.end_headers(); self.wfile.write(str(len(veri)).encode())
http.server.ThreadingHTTPServer(('127.0.0.1', 8081), H).serve_forever()
