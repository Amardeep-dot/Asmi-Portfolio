import json,base64
from pathlib import Path
root=Path(__file__).resolve().parent.parent
paths={'/':('src/index.html','text/html; charset=utf-8'),'/style.css':('src/style.css','text/css; charset=utf-8'),'/app.js':('src/app.js','application/javascript; charset=utf-8'),'/hero.webp':('assets/hero.webp','image/webp'),'/flowers.webp':('assets/flowers.webp','image/webp'),'/asmi.webp':('assets/asmi.webp','image/webp')}
assets={}
for name,(file,mime) in paths.items():
    p=root/file
    if mime.startswith('image/'): assets[name]={'mime':mime,'base64':base64.b64encode(p.read_bytes()).decode()}
    else: assets[name]={'mime':mime,'body':p.read_text()}
dist=root/'dist/server'; dist.mkdir(parents=True,exist_ok=True)
(dist/'index.js').write_text('const ASSETS = '+json.dumps(assets,separators=(',',':'))+';\n'+(root/'src/worker.js').read_text())
(dest:=root/'dist/.openai').mkdir(parents=True,exist_ok=True)
(dest/'hosting.json').write_text((root/'.openai/hosting.json').read_text())
print('Built self-contained Worker with',len(assets),'assets.')
