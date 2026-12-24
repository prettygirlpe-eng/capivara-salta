# Monta a versão instalável (pasta app/ e o .zip para o Netlify Drop) a partir dos arquivos do jogo.
import json, re, shutil, time, zipfile, pathlib
R = pathlib.Path(__file__).parent; A = R / 'app'
JS = ['core.js', 'levels.js', 'art.js', 'som.js', 'main.js']
for f in JS: shutil.copy(R / f, A / f)
h = (R / 'index.html').read_text()
h = re.sub(r'<meta name="claude:search".*\n', '', h).replace('<script src="icone.js"></script>\n', '')
h, n = re.subn(r'<link rel="stylesheet" href="https://fonts.*\n', '''<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icon-192.png">
<link rel="apple-touch-icon" href="icon-maskable-192.png">
<meta name="theme-color" content="#1f9fd0">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Capivara Salta">
<style>
@font-face{font-family:"Lilita One";src:url(fonts/lilita.woff2) format("woff2")}
@font-face{font-family:Nunito;font-weight:700;src:url(fonts/nunito700.woff2) format("woff2")}
@font-face{font-family:Nunito;font-weight:800;src:url(fonts/nunito800.woff2) format("woff2")}
</style>
''', h); assert n == 1
b = '<button class="som">Som ligado</button></div>\n  <label>'; assert b in h
h = h.replace(b, '<button id="instalar" hidden>Instalar o jogo</button>' + b)
h = h.replace('</body>', '<script src="instalar.js"></script>\n</body>'); (A / 'index.html').write_text(h)
(A / 'instalar.js').write_text('''// Botão de instalar e funcionamento sem internet.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
{
  const b = document.getElementById('instalar'); let ev = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = false; });
  addEventListener('appinstalled', () => { b.hidden = true; });
  b.addEventListener('click', async () => { if (!ev) return; ev.prompt(); await ev.userChoice; ev = null; b.hidden = true; });
}
''')
ic = lambda s, m: {'src': f"icon{'-maskable' if m else ''}-{s}.png", 'sizes': f'{s}x{s}', 'type': 'image/png', 'purpose': 'maskable' if m else 'any'}
(A / 'manifest.webmanifest').write_text(json.dumps({'id': './', 'name': 'Capivara Salta', 'short_name': 'Capivara Salta', 'description': 'Jogo de plataforma com 12 fases pelos biomas do Brasil.', 'start_url': './', 'scope': './', 'display': 'fullscreen', 'orientation': 'landscape', 'background_color': '#8fdcd8', 'theme_color': '#1f9fd0', 'lang': 'pt-BR', 'icons': [ic(192, 0), ic(512, 0), ic(192, 1), ic(512, 1)]}, ensure_ascii=False, indent=1))
files = ['./'] + sorted(str(p.relative_to(A)) for p in A.rglob('*') if p.is_file() and p.name not in ('sw.js', 'index.html'))
(A / 'sw.js').write_text("const V = 'capivara-%s', F = %s;\n" % (time.strftime('%Y%m%d%H%M%S'), json.dumps(files)) + '''self.addEventListener('install', e => e.waitUntil(caches.open(V).then(c => c.addAll(F.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('capivara-') && x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request))); });
''')
with zipfile.ZipFile(R / 'capivara-salta-app.zip', 'w', zipfile.ZIP_DEFLATED) as z:
    for p in sorted(A.rglob('*')):
        if p.is_file(): z.write(p, p.relative_to(A))
