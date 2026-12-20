"""Build the files for a dedicated HTTPS origin. Nothing is uploaded."""
from hashlib import sha256
from pack import root, src, read, doc

web = root / 'web'
web.mkdir(exist_ok=True)
tags = """<link rel="manifest" href="./manifest.webmanifest">
  <link rel="apple-touch-icon" sizes="180x180" href="./icon-180.png">
  <link rel="icon" href="./icon-192.png">
  <meta name="apple-mobile-web-app-title" content="NEXUS CORE">
  <meta name="mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">"""
html = doc.replace('<!--WEB-->',tags).replace("img-src data:;", "img-src data: 'self'; worker-src 'self'; connect-src 'self'; manifest-src 'self';")
(web/'index.html').write_text(html,encoding='utf-8')
version=sha256(html.encode())
for file in ['manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png']:
    data=(src/file).read_bytes()
    version.update(data)
    (web/file).write_bytes(data)
worker=read('sw.js')
version.update(worker.encode())
(web/'sw.js').write_text(worker.replace('__HASH__',version.hexdigest()[:16]),encoding='utf-8')
