"""Local-only preview. Exposes just the six web assets and the demo."""
from http.server import BaseHTTPRequestHandler,ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit
from mimetypes import guess_type

root=Path(__file__).resolve().parent
web=root/'web'
routes={str('/'+item):web/item for item in ('index.html','manifest.webmanifest','sw.js','icon-180.png','icon-192.png','icon-512.png')}
routes['/']=web/'index.html'
routes['/demo']=root.parent/'NEXUS-Universal-demo.html'

class Preview(BaseHTTPRequestHandler):
    def do_GET(self):
        file=routes.get(urlsplit(self.path).path)
        if self.headers.get('Host') not in ('127.0.0.1:8768','localhost:8768') or file is None or not file.is_file():
            self.send_error(404)
            return
        data=file.read_bytes()
        types={'.webmanifest':'application/manifest+json','.js':'text/javascript','.html':'text/html; charset=utf-8'}
        self.send_response(200)
        self.send_header('Content-Type',types.get(file.suffix,guess_type(file.name)[0]))
        self.send_header('Cache-Control','no-cache')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('X-Content-Type-Options','nosniff')
        self.send_header('X-Frame-Options','SAMEORIGIN')
        self.end_headers()
        self.wfile.write(data)
    def log_message(self,*args):pass

if __name__=='__main__':
    print("Abra http://127.0.0.1:8768/ neste computador.",flush=True)
    ThreadingHTTPServer(('127.0.0.1',8768),Preview).serve_forever()
