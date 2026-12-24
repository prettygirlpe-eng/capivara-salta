// Ícone do jogo quando ele é instalado como aplicativo no computador.
function appIcon() {
  const k = document.createElement('canvas'); k.width = k.height = 256; const x = k.getContext('2d');
  x.beginPath(); x.roundRect(12, 12, 232, 232, 52); x.clip();
  const g = x.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#1f9fd0'); g.addColorStop(1, '#8fdcd8'); x.fillStyle = g; x.fillRect(0, 0, 256, 256);
  disc(x, 196, 70, 34, '#fff6cf'); disc(x, 40, 206, 70, '#3f9f7c'); disc(x, 214, 214, 62, '#1f6f52');
  x.fillStyle = '#7ccb3a'; x.fillRect(0, 202, 256, 54); x.fillStyle = '#b6ea5a'; x.fillRect(0, 202, 256, 7);
  x.translate(118, 216); x.scale(4.1, 4.1); capy(x, { run: .8, pow: 1 });
  return k.toDataURL('image/png');
}
(async () => {
  try { const d = window.claude && window.claude.use ? await window.claude.use('desktop') : null; if (d && d.app) await d.app.dock.setIcon(appIcon()); } catch (e) { console.error(e); }
})();
