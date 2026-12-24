// Tela, controles, menus e progresso salvo.
{
  const $ = id => document.getElementById(id), cv = $('tela'), c = cv.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let sv = { open: 1, lives: 5, fruits: 0, seeds: {}, best: {}, som: true, facil: false };
  try { Object.assign(sv, JSON.parse(localStorage.getItem('capivara') || '{}')); } catch (e) { }
  const save = () => { try { localStorage.setItem('capivara', JSON.stringify(sv)); } catch (e) { } };
  Som.on = sv.som;

  let mode = 'title', lv = 0, w = null, cam = 0, time = 0, parts = [], shake = 0, wipe = 0, banner = 0, chunks = [], S = 1, dpr = 1, vw = 800, vh = 480, oy = 0, clock = 0, runPh = 0, hudKey = '', bumps = [];
  function size() {
    const W = innerWidth, H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); cv.width = W * dpr; cv.height = H * dpr;
    vw = Math.max(500, 480 * W / H); const s = W / vw; vh = H / s; oy = (vh - 480) * .55; S = s * dpr; chunks = [];
  }
  addEventListener('resize', size); size();

  // ---- controles ----
  const key = {}, touch = { l: 0, r: 0, j: 0, run: 0, held: 0 }, MAP = { ArrowLeft: 'l', KeyA: 'l', ArrowRight: 'r', KeyD: 'r', ArrowUp: 'j', KeyW: 'j', Space: 'j', KeyZ: 'j', KeyK: 'j', ShiftLeft: 'run', ShiftRight: 'run', KeyX: 'run', KeyJ: 'run', ArrowDown: 'd', KeyS: 'd' };
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return; const pl = mode === 'play';
    if (MAP[e.code]) { if (pl) { key[MAP[e.code]] = 1; e.preventDefault(); } else if (e.code.startsWith('Arrow')) { const b = [...document.querySelectorAll('.painel:not([hidden]) button:not(:disabled)')], i = b.indexOf(document.activeElement); if (b.length) { e.preventDefault(); b[(i + (e.code === 'ArrowLeft' || e.code === 'ArrowUp' ? -1 : 1) + b.length) % b.length].focus(); } } }
    if ((e.code === 'Escape' || e.code === 'KeyP') && !e.repeat) { if (pl) pause(); else if (mode === 'pause') resume(); }
    if (e.code === 'KeyM' && !e.repeat) setSound(!Som.on);
  });
  addEventListener('keyup', e => { if (MAP[e.code]) key[MAP[e.code]] = 0; });
  addEventListener('blur', () => { for (const k in key) key[k] = 0; if (mode === 'play') pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && mode === 'play') pause(); });
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('toque');
  addEventListener('touchstart', () => document.body.classList.add('toque'), { once: true, passive: true });
  const dir = $('dir'), setDir = e => { const r = dir.getBoundingClientRect(), a = e.clientX - r.left < r.width / 2; if (touch.l !== (a ? 1 : 0)) touch.held = 0; touch.l = a ? 1 : 0; touch.r = a ? 0 : 1; dir.dataset.d = a ? 'l' : 'r'; };
  dir.addEventListener('pointerdown', e => { dir.setPointerCapture(e.pointerId); setDir(e); }); dir.addEventListener('pointermove', e => { if (touch.l || touch.r) setDir(e); });
  for (const k of ['pointerup', 'pointercancel']) dir.addEventListener(k, () => { touch.l = touch.r = touch.held = 0; dir.dataset.d = ''; });
  for (const [id, k] of [['pular', 'j'], ['correr', 'run']]) { const b = $(id); b.addEventListener('pointerdown', e => { b.setPointerCapture(e.pointerId); touch[k] = 1; }); for (const q of ['pointerup', 'pointercancel']) b.addEventListener(q, () => touch[k] = 0); }
  $('toques').addEventListener('contextmenu', e => e.preventDefault());
  let gpS = 0;
  function input() {
    let g = {}; const p = navigator.getGamepads ? [...navigator.getGamepads()].find(Boolean) : null;
    if (p) { const b = i => p.buttons[i] && p.buttons[i].pressed; g = { l: p.axes[0] < -.35 || b(14), r: p.axes[0] > .35 || b(15), d: b(13), j: b(0) || b(1), run: b(2) || b(3) || b(5) }; if (b(9) && !gpS && mode === 'play') pause(); gpS = b(9); }
    if (touch.l || touch.r) touch.held++;
    const o = {}; for (const k of ['l', 'r', 'd', 'j', 'run']) o[k] = !!(key[k] || touch[k] || g[k]);
    // no toque, segurar a direção por um instante já faz correr; só o botão cospe pimenta
    if (touch.held > 30 && !o.run) { const m = w.p.pr; w.p.pr = 1; o.run = true; o.auto = m; }
    return o;
  }

  // ---- menus ----
  const show = id => { for (const p of document.querySelectorAll('.painel')) p.hidden = p.id !== id; $('hud').hidden = $('toques').hidden = !['play', 'pause'].includes(mode); if (id) { const b = $(id).querySelector('[data-foco]') || $(id).querySelector('button'); if (b) b.focus({ preventScroll: true }); } };
  const setSound = v => { Som.on = sv.som = v; save(); for (const b of document.querySelectorAll('.som')) b.textContent = v ? 'Som ligado' : 'Som desligado'; };
  const total = () => Object.values(sv.seeds).flat().filter(Boolean).length, tm = s => `${s / 60 | 0}:${String(s % 60 | 0).padStart(2, '0')}`;
  const icon = (fn, W, H) => { const k = document.createElement('canvas'); k.width = W * 3; k.height = H * 3; const x = k.getContext('2d'); x.scale(3, 3); fn(x); return k.toDataURL(); };
  const IC = { seed: icon(x => { x.translate(21, 35); DRAW.seed(x, {}, 0); }, 42, 42), fruit: icon(x => { x.translate(12, 22); DRAW.fruit(x, {}, 0); }, 24, 24), capy: icon(x => { x.translate(8, 38); x.beginPath(); x.rect(-6, -38, 28, 22); x.clip(); capy(x, {}); }, 30, 24) };
  for (const im of document.querySelectorAll('img[data-i]')) im.src = IC[im.dataset.i];
  const seedRow = a => [0, 1, 2].map(i => `<img src="${IC.seed}" alt="" class="${a && a[i] ? '' : 'falta'}">`).join('');
  function title() { mode = 'title'; w = null; $('jogar').textContent = sv.open > 1 ? `Continuar na fase ${Math.min(12, sv.open)}` : 'Jogar'; $('total').textContent = total(); $('facil').checked = sv.facil; Som.play('dia'); show('inicio'); }
  function map() {
    mode = 'map'; w = null; Som.play('dia');
    $('lista').innerHTML = LEVELS.map((L, i) => { const ok = i < sv.open, s = sv.seeds[i]; return `<button data-n="${i}" ${ok ? '' : 'disabled'} ${i === Math.min(11, sv.open - 1) ? 'data-foco' : ''}><canvas width="320" height="180"></canvas><b>${i + 1}. ${L.name}</b><span class="linha">${ok ? `<span class="sem" role="img" aria-label="${(s || []).filter(Boolean).length} de 3 sementes">${seedRow(s)}</span><span>${sv.best[i] ? tm(sv.best[i]) : 'Nova'}</span>` : '<span>Passe a fase anterior para abrir</span>'}</span></button>`; }).join('');
    $('lista').querySelectorAll('canvas').forEach((k, i) => { const x = k.getContext('2d'); x.scale(.46, .46); const th = LEVELS[i].theme; drawBack(x, th, i * 210, 700, 392, -88, .46, 0); const g = TH[th].g; x.fillStyle = g[2]; x.fillRect(0, 350, 700, 50); x.fillStyle = g[0]; x.fillRect(0, 344, 700, 16); x.fillStyle = g[1]; x.fillRect(0, 344, 700, 5); });
    show('mapa');
  }
  $('lista').addEventListener('click', e => { const b = e.target.closest('button'); if (b) { Som.unlock(); start(+b.dataset.n); } });
  function start(n, keep) {
    lv = n; const L = LEVELS[n]; if (!keep) clock = 0;
    w = new World(L, keep || { pow: sv.facil ? 1 : 0 }); cam = camGoal(); chunks = []; parts = []; bumps = []; mode = 'play'; wipe = calm ? 0 : 1; banner = keep && keep.check ? 0 : 190; hudKey = '';
    for (const k in key) key[k] = 0; Object.assign(touch, { l: 0, r: 0, j: 0, run: 0, held: 0 });
    Som.play({ gruta: 'gruta', fornalha: 'gruta', praia: 'praia', pantanal: 'praia', serra: 'praia', junina: 'festa', cerrado: 'festa', castelo: 'chefe' }[L.theme] || 'dia'); show(null); if (document.activeElement) document.activeElement.blur();
  }
  function pause() { mode = 'pause'; $('pfase').textContent = `Fase ${lv + 1}: ${LEVELS[lv].name}`; $('pdica').textContent = LEVELS[lv].tip; show('pausa'); }
  function resume() { mode = 'play'; show(null); document.activeElement.blur(); }
  function endLevel() {
    const s = Math.round(clock / 60), old = sv.seeds[lv] || [0, 0, 0]; sv.seeds[lv] = old.map((v, i) => v || w.seeds[i] ? 1 : 0); const rec = !sv.best[lv] || s < sv.best[lv]; if (rec) sv.best[lv] = s;
    sv.open = Math.max(sv.open, Math.min(12, lv + 2)); save();
    if (lv === 11) { mode = 'fim'; $('fsem').textContent = total(); $('ftxt').textContent = total() === 36 ? 'As 36 sementes voltaram para a terra. Todos os biomas florescem de novo.' : `Ainda há ${36 - total()} sementes escondidas nas fases.`; Som.play('festa'); show('final'); return; }
    mode = 'done'; $('dfase').textContent = LEVELS[lv].name; $('dsem').innerHTML = seedRow(sv.seeds[lv]); $('dtempo').textContent = tm(s) + (rec ? ' (seu melhor tempo)' : `. Melhor: ${tm(sv.best[lv])}`); $('dfru').textContent = w.fruits; $('prox').textContent = `Ir para a fase ${lv + 2}`; show('venceu');
  }
  function died() {
    if (!sv.facil) sv.lives--;
    if (sv.lives <= 0) { sv.lives = 5; save(); mode = 'over'; $('ofase').textContent = `Você parou na fase ${lv + 1}, ${LEVELS[lv].name}. Seu progresso está guardado.`; show('perdeu'); return; }
    save(); start(lv, { check: w.check, seeds: w.seeds, pow: sv.facil ? 1 : 0 });
  }
  const on = (id, f) => $(id).addEventListener('click', () => { Som.unlock(); f(); });
  on('jogar', () => start(Math.min(12, sv.open) - 1)); on('fases', map); on('voltar', title); on('seguir', resume); on('recomecar', () => start(lv)); on('sair', map); on('prox', () => start(lv + 1)); on('repetir', () => start(lv)); on('dmapa', map); on('denovo', () => start(lv)); on('omapa', map); on('fmapa', map); on('bpausa', pause);
  for (const b of document.querySelectorAll('.som')) b.addEventListener('click', () => { Som.unlock(); setSound(!Som.on); }); setSound(sv.som);
  $('facil').addEventListener('change', e => { sv.facil = e.target.checked; save(); });

  // ---- efeitos ----
  const burst = (x, y, n, cols, v = 3, g = .18, r = 4) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, q = v * (.4 + Math.random() * .8); parts.push({ x, y, vx: Math.cos(a) * q, vy: Math.sin(a) * q - v * .4, g, r: r * (.6 + Math.random() * .7), t: 0, m: 26 + Math.random() * 18, f: cols[i % cols.length] }); } };
  const word = (x, y, s) => parts.push({ x, y, vx: 0, vy: -1, g: 0, t: 0, m: 50, s });
  function react(e) {
    Som.fx(e.k); const g = TH[LEVELS[lv].theme].g;
    if (e.k === 'fruit') { burst(e.x, e.y, 5, ['#ffd0a0', '#ff5a5a'], 2, .05, 3); if (++sv.fruits % 100 === 0) { sv.lives++; Som.fx('life'); word(e.x, e.y - 20, 'Vida extra'); } }
    if (e.k === 'seed') { burst(e.x, e.y, 22, ['#ffd23e', '#fff2a8', '#ff9a1f'], 5, .08, 5); word(e.x, e.y - 24, 'Semente de ouro'); }
    if (e.k === 'poof' || e.k === 'puff') burst(e.x, e.y, e.k === 'puff' ? 4 : 10, ['#fff', '#ffe9c8'], 2.6, .02, 6);
    if (e.k === 'land') burst(e.x, e.y, 3, [g[1], '#fff'], 1.2, .02, 3); if (e.k === 'jump') burst(e.x, e.y, 3, ['#fff'], 1.2, 0, 3);
    if (e.k === 'brick') burst(e.x + 16, e.y + 16, 10, ['#d8653a', '#f59a6a', '#7a2c1c'], 4, .3, 5); if (e.k === 'bump') bumps.push({ x: e.x / T, y: e.y / T, t: 0 });
    if (e.k === 'slam') { shake = 9; burst(e.x, e.y, 8, ['#e8dcc8'], 3, .08, 5); } if (e.k === 'check') { burst(e.x + 16, e.y, 14, ['#2fbf7a', '#ffd24a'], 4); word(e.x, e.y - 12, 'Ponto de volta'); }
    if (e.k === 'bosshit') shake = 12; if (e.k === 'bossdead') { shake = 24; burst(e.x, e.y, 50, ['#ffd23e', '#ff5a5a', '#fff', '#2fc09a'], 8, .15, 7); Som.play('dia'); } if (e.k === 'boss') { Som.play('chefe'); shake = 14; }
    if (e.k === 'goal') for (let i = 0; i < 4; i++) burst(e.x + i * 24, e.y, 14, ['#ff5a5a', '#ffd23e', '#2fc09a', '#4a8aff'], 5, .12, 5); if (e.k === 'power' || e.k === 'cafe') { burst(e.x, e.y, 16, ['#ffb04a', '#fff2a8'], 4, .04); if (e.k === 'cafe') word(e.x, e.y - 20, 'Café forte'); }
    if (e.k === 'hurt') { shake = 8; burst(e.x, e.y, 10, ['#ff9a1f', '#ffd08a'], 4, .2); }
  }
  const camGoal = () => { const m = w.W * T - vw; let g = w.p.x - vw * .4 + w.p.face * vw * .05; if (w.lock && w.boss && !w.boss.dead) g = Math.min(Math.max(g, w.lock - 20), Math.max(w.lock - 20, w.lock + 20 * T + 30 - vw)); return Math.max(0, Math.min(m, g)); };

  function tick() {
    time++;
    if (mode === 'play') {
      if (wipe) wipe = Math.max(0, wipe - .03); if (banner) banner--;
      const i = input(); w.step(i); if (touch.held > 30 && !touch.run && !key.run) w.p.pr = 0; if (!w.done) clock++;
      for (const e of w.ev) react(e); w.ev.length = 0; cam += (camGoal() - cam) * .12;
      if (w.p.cafe && time % 4 === 0) parts.push({ x: w.p.x + 12 - w.p.vx * 2, y: w.p.y + 18, vx: 0, vy: -.4, g: 0, r: 7, t: 0, m: 20, f: ['#ffd23e', '#ff8ac0', '#7ae0ff'][time / 4 % 3 | 0] });
      if (w.dead > 75) died(); else if (w.done > 110) endLevel();
    }
    if (mode === 'title' && !calm) cam += 1.6;
    if (mode !== 'pause') { for (const p of parts) { p.t++; p.x += p.vx; p.y += p.vy; p.vy += p.g; } parts = parts.filter(p => p.t < p.m); for (const b of bumps) b.t++; bumps = bumps.filter(b => b.t < 12); if (shake) shake--; }
  }

  // ---- desenho ----
  function fx(k) { if (!k || calm) return; for (let i = 0; i < 34; i++) { const h = hash(i, 11), g = hash(i, 23), sp = k === 'ember' ? -1 : k === 'snow' ? 1.1 : .7, y = (((g * vh + time * sp * (.6 + h)) % vh) + vh) % vh, x = (((h * 1400 - cam * .7 + Math.sin(time / 50 + i) * 26 - time * .3) % (vw + 40)) + vw + 40) % (vw + 40) - 20; if (k === 'leaf') { c.save(); c.translate(x, y); c.rotate(time / 40 + i); disc(c, 0, 0, 6, i % 2 ? '#d8e85a' : '#7fc83a', 2.6); c.restore(); } else disc(c, x, y, k === 'snow' ? 1.6 + h * 2.4 : 1.2 + h * 1.8, k === 'snow' ? '#fff' : i % 2 ? '#ffb04a' : '#ff6a2a'); } }
  function scene() {
    const L = LEVELS[lv], th = L.theme, t = TH[th], s = shake && !calm ? Math.sin(time * 2.1) * shake * .4 : 0, cx = Math.round(cam * S) / S;
    drawBack(c, th, cx, vw, vh, oy, S, time); c.save(); c.translate(-cx, oy + s);
    const x0 = Math.max(0, Math.floor(cx / T) - 1), x1 = Math.min(w.W - 1, Math.floor((cx + vw) / T) + 1), low = vh - oy + 12;
    for (let x = x0; x <= x1; x++) { if (w.at(x, ROWS - 1) === '#') { c.fillStyle = mix(t.g[2], t.g[3], .62); c.fillRect(x * T, 478, T + .7, 26); c.fillStyle = t.g[3]; c.fillRect(x * T, 500, T + .7, 74); c.fillStyle = t.g[4]; c.fillRect(x * T, 570, T + .7, Math.max(0, low - 570)); } if (w.at(x, 0) === '#') { c.fillStyle = t.g[3]; c.fillRect(x * T, -oy - 12, T + .7, oy + 13); } }
    const back = ['check', 'goal', 'pira', 'item', 'stal', 'crush'], see = e => e.x + e.w > cx - 130 && e.x < cx + vw + 110;
    for (const e of w.ents) if (back.includes(e.k) && see(e)) drawEnt(c, e, w, th, time);
    for (let i = Math.floor(x0 / CH); i <= Math.floor(x1 / CH); i++) { const k = chunks[i] || (chunks[i] = chunk(w, i, S, th)); c.drawImage(k, i * CH * T, 0, k.width / S, k.height / S); }
    for (let x = x0; x <= x1; x++) for (let y = 0; y < ROWS; y++) { const q = w.at(x, y); if ('?PQBUcD'.includes(q)) { const b = bumps.find(b => b.x === x && b.y === y); drawDyn(c, w, q, x * T, y * T - (b ? Math.sin(b.t / 12 * 3.14) * 8 : 0), time); } }
    for (const e of w.ents) if (!back.includes(e.k) && see(e)) drawEnt(c, e, w, th, time);
    const p = w.p; if (!(p.inv && time % 8 < 3)) { c.save(); const d = w.dead; runPh += Math.abs(p.vx) * .085; c.translate(p.x + 12, p.y + 31 - (d ? Math.sin(Math.min(1, d / 60) * 3.6) * 90 : 0)); if (d) c.rotate(d / 14); c.scale(p.face, 1); const st = p.ground ? 1 : 1 + Math.min(.12, Math.abs(p.vy) * .009); c.scale(1 / st, st); if (p.cafe) { c.globalAlpha = p.cafe < 90 && time % 10 < 5 ? .1 : .4; disc(c, 2, -18, 27, ['#ffd23e', '#ff8ac0', '#7ae0ff'][time / 6 % 3 | 0]); c.globalAlpha = 1; } capy(c, { run: Math.abs(p.vx) > .3 ? runPh : 0, air: !p.ground && !d, pow: p.pow, sad: d, blink: time % 190 < 7 }); c.restore(); }
    drawLiquid(c, w, th, x0, x1, low, time);
    for (const q of parts) { c.globalAlpha = 1 - (q.t / q.m) ** 2; if (q.s) { c.font = '400 19px "Lilita One", sans-serif'; c.textAlign = 'center'; c.lineWidth = 5; c.strokeStyle = '#3a1420'; c.lineJoin = 'round'; c.strokeText(q.s, q.x, q.y); c.fillStyle = '#fff2b8'; c.fillText(q.s, q.x, q.y); } else disc(c, q.x, q.y, Math.max(.5, q.r * (1 - q.t / q.m * .7)), q.f); } c.globalAlpha = 1;
    c.restore(); fx(t.fx);
    if (w.lock && w.boss && !w.boss.dead) { const n = w.boss.max, W = 46, X = vw / 2 - n * W / 2; for (let i = 0; i < n; i++) { box(c, X + i * W, 62, W - 6, 15, 7, '#2a1018'); if (i < w.boss.hp) { box(c, X + i * W + 2, 64, W - 10, 11, 5, '#e8303f'); box(c, X + i * W + 5, 65.5, W - 18, 3, 2, '#ff9a90'); } } }
    if (banner) { const a = Math.min(1, banner / 22, (190 - banner) / 14); c.globalAlpha = Math.max(0, a); c.textAlign = 'center'; const y = oy + 150, z = Math.min(46, vw / 13); c.lineJoin = 'round'; c.strokeStyle = '#3a1420'; c.font = `400 ${z}px "Lilita One", sans-serif`; c.lineWidth = 10; c.strokeText(L.name, vw / 2, y); c.fillStyle = '#ffd23e'; c.fillText(L.name, vw / 2, y); const f = Math.min(19, vw / 31); c.font = `700 ${f}px "Nunito", sans-serif`; c.lineWidth = 5; c.strokeText(L.tip, vw / 2, y + 32); c.fillStyle = '#fff'; c.fillText(L.tip, vw / 2, y + 32); c.globalAlpha = 1; }
    if (wipe) { const px = p.x + 12 - cx, py = p.y + 15 + oy, r = (1 - wipe) ** 2 * Math.hypot(vw, vh); c.fillStyle = '#2a1018'; c.beginPath(); c.rect(0, 0, vw, vh); c.arc(px, py, r, 0, 7, true); c.fill(); }
  }
  function poster() { // tela inicial: a capivara grande em primeiro plano
    drawBack(c, 'mata', cam * .6, vw, vh, oy, S, time); const g = TH.mata.g, y = vh - Math.min(120, vh * .17), wide = vw > 720, z = wide ? 7.4 : Math.min(6.2, vw / 90, vh * .36 / 46), x = wide ? vw * .73 : vw * .5;
    c.fillStyle = g[2]; c.fillRect(0, y, vw, vh); c.fillStyle = g[3]; c.fillRect(0, y + 74, vw, vh);
    for (let k = -1; k < vw / 90 + 1; k++) { const q = k * 90 - cam * 1.6 % 90, n = k + Math.floor(cam * 1.6 / 90), h = hash(n, 5); box(c, q + h * 40, y + 48 + h * 20, 34, 17, 8, g[3]); box(c, q + h * 40, y + 45 + h * 20, 31, 14, 7, mix(g[2], g[1], .28)); }
    for (const [d, col, a] of [[8, mix(g[0], g[3], .45), 27], [0, g[0], 21]]) { c.fillStyle = col; c.beginPath(); c.rect(0, y, vw, 18 + d); for (let k = -1; k < vw / 24 + 2; k++) { const q = k * 24 - cam * 1.6 % 24, n = k + Math.floor(cam * 1.6 / 24); c.moveTo(q + 14, y + 16 + d); c.ellipse(q, y + 16 + d, 14, a * (.5 + hash(n, 2) * .7), 0, 0, 7); } c.fill(); } c.fillStyle = g[1]; c.fillRect(0, y, vw, 7);
    c.globalAlpha = .25; disc(c, x - 10, y + 12, 21 * z, '#1c3a10', 9); c.globalAlpha = 1; const run = calm ? .8 : time * .17;
    c.save(); c.translate(x, y + 8); c.scale(z, z); capy(c, { run, pow: 1, blink: time % 210 < 8 }); c.restore();
    const cz = z * .42; if (!wide) { c.save(); c.translate(x - 27 * z, y + 8); c.scale(cz, cz); DRAW.crab(c, {}, time); c.restore(); }
    for (let i = 0; i < 3; i++) { c.save(); c.translate(x + (22 + i * 9) * z, y - (13 + Math.sin(i * 1.4 + .4) * 8) * z); c.scale(z * .32, z * .32); DRAW.fruit(c, { ox: i * 60 }, time); c.restore(); }
  }
  function draw() {
    c.setTransform(S, 0, 0, S, 0, 0); if (w) scene(); else poster();
    if (w) { const k = [sv.facil ? 'livre' : sv.lives, sv.fruits % 100, w.seeds.join(''), lv].join(); if (k !== hudKey) { hudKey = k; $('hvida').textContent = sv.facil ? 'Livre' : sv.lives; $('hfru').textContent = sv.fruits % 100; $('hsem').innerHTML = seedRow(w.seeds); $('hfase').textContent = `Fase ${lv + 1}`; } }
  }
  let last = 0, acc = 0;
  function loop(n) { const d = Math.min(100, n - last); last = n; acc += d; let k = 0; while (acc >= 1000 / 60 - .5 && k++ < 6) { acc = Math.max(0, acc - 1000 / 60); tick(); } draw(); requestAnimationFrame(loop); }

  const hot = window.claude && window.claude.hot;
  if (hot && hot.snapshot) hot.snapshot(() => w ? { lv, clock, check: w.check, seeds: w.seeds, pow: w.p.pow } : {});
  const boot = d => { title(); if (d && d.seeds) { start(d.lv, d); clock = d.clock | 0; pause(); } requestAnimationFrame(loop); };
  if (hot && hot.ready) hot.ready(boot); else boot((hot && hot.data) || {});
  window.__jogo = { start, get w() { return w; }, get mode() { return mode; }, set cam(v) { cam = v; } };
}
