// Botão de instalar e funcionamento sem internet.
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(() => {});
{
  const b = document.getElementById('instalar'); let ev = null;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); ev = e; b.hidden = false; });
  addEventListener('appinstalled', () => { b.hidden = true; });
  b.addEventListener('click', async () => { if (!ev) return; ev.prompt(); await ev.userChoice; ev = null; b.hidden = true; });
}
