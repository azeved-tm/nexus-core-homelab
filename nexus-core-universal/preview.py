from html import escape
from web import html
from pack import read, binary, doc, model, root

control = """
addEventListener('message', e=>{
  if(e.source!==parent || e.data!=='demo:reset')return;
  if(wall)setWall(false);
  if(!demo)changeMode();
  if(demo)run('reset');
});
"""
content = doc.replace('</body>', '<script>'+control+'</script></body>')
outer = read('preview.html').replace('__LOGO__',model['mark']).replace('@MANROPE@',binary('manrope.woff2'))
(root.parent / 'NEXUS-Universal-demo.html').write_text(outer.replace('__DOC__',escape(content)),encoding='utf-8')
