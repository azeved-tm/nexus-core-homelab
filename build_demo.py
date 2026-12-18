from pathlib import Path
from base64 import b64encode
import sys
import json
from html import escape
import app
ui = app.UI
def uri(name, mime):
    return 'data:'+mime+';base64,'+b64encode((ui/name).read_bytes()).decode()
model = dict(app.model(None,True),offline=True)
html=(ui/'index.html').read_text().replace('__MODEL__',escape(json.dumps(model,ensure_ascii=False)))
css=(ui/'style.css').read_text()+'\n'+(ui/'integrations.css').read_text()
for name in ['manrope.woff2','plex.woff2']:
    css=css.replace('/'+name,uri(name,'font/woff2'))
html=html.replace('<link rel="stylesheet" href="/style.css">','<style>'+css+'</style>')
html=html.replace('<link rel="stylesheet" href="/integrations.css">','')
html=html.replace('<meta charset="utf-8">','''<meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; font-src data:; img-src data:; form-action 'none'; base-uri 'none'">''')
for name in ['integrations.js','hardware.js','app.js']:
    html=html.replace('<script defer src="/'+name+'"></script>','')
    html=html.replace('</body>','<script>'+ (ui/name).read_text() +'</script></body>')
html=html.replace('/mark.svg',uri('mark.svg','image/svg+xml'))
for name in ['Plex-LICENSE.txt','Manrope-LICENSE.txt']:
    html=html.replace('</body>','<template>'+escape((ui/name).read_text())+'</template></body>')
html='\n'.join(line.rstrip() for line in html.splitlines())+'\n'
if __name__ == '__main__':
    Path(sys.argv[1] if len(sys.argv)>1 else 'NEXUS-CORE-demo.html').write_text(html, encoding="utf-8")
