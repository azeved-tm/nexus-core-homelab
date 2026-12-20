from pathlib import Path
from base64 import b64encode
import json

root = Path(__file__).resolve().parent
src = root / 'mobile'
def read(filename):
    return (src / filename).read_text(encoding='utf-8')

def binary(filename):
    return b64encode((src / filename).read_bytes()).decode('ascii')

assets = root / "app/src/main/assets"
assets.mkdir(exist_ok=True, parents=True)
model = {k: json.loads(read(k+'.json')) for k in ['demo','inventory','proxmox','evidence']}
model['mark'] = 'data:image/svg+xml;base64,' + binary('mark.svg')
visuals = '\n'.join(read(f + '.js') for f in ('hardware','icons','inventory'))
interface = '\n'.join(read(f + '.js') for f in ('live','app'))
js = '\n\n'.join((visuals, read('universal.js'), interface))
css = '\n'.join((read('app.css'), read('universal.css'), ''))
css = css.replace('@MANROPE@', binary('manrope.woff2')).replace('@PLEX@',binary('plex.woff2'))
doc = read('template.html').replace('__CSS__',css).replace('__JS__',js)
doc = doc.replace('__DATA__',json.dumps(model,ensure_ascii=False).replace('<','\\u003c'))
for f in ['Manrope-LICENSE.txt','Plex-LICENSE.txt']:
    doc = doc.replace('</body>', '<!-- '+read(f).replace('--','- -')+'-->\n</body>')
(assets / 'index.html').write_text(doc, encoding='utf-8')
